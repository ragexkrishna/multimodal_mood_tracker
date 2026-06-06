import os
import numpy as np
import librosa
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, classification_report

DATASET_PATH = "dataset"
MODEL_PATH = "voice_emotion_model.pkl"
LABEL_ENCODER_PATH = "voice_label_encoder.pkl"
SAMPLE_RATE = 22050
N_MFCC = 40


def extract_features(file_path):
    """Extract MFCC + delta + delta-delta features from a WAV file."""
    try:
        audio, sr = librosa.load(file_path, sr=SAMPLE_RATE, duration=3.0)
        # Pad or trim to 3 seconds
        target_length = SAMPLE_RATE * 3
        if len(audio) < target_length:
            audio = np.pad(audio, (0, target_length - len(audio)))
        else:
            audio = audio[:target_length]

        # Extract MFCCs
        mfcc = librosa.feature.mfcc(y=audio, sr=sr, n_mfcc=N_MFCC)
        mfcc_delta = librosa.feature.delta(mfcc)
        mfcc_delta2 = librosa.feature.delta(mfcc, order=2)

        # Mean and std across time frames
        features = np.concatenate([
            np.mean(mfcc, axis=1),
            np.std(mfcc, axis=1),
            np.mean(mfcc_delta, axis=1),
            np.std(mfcc_delta, axis=1),
            np.mean(mfcc_delta2, axis=1),
            np.std(mfcc_delta2, axis=1),
        ])
        return features
    except Exception as e:
        print(f"  [SKIP] {file_path}: {e}")
        return None


def load_dataset():
    """Load all audio files from dataset/ subdirectories."""
    features_list = []
    labels = []

    emotion_classes = [d for d in os.listdir(DATASET_PATH)
                       if os.path.isdir(os.path.join(DATASET_PATH, d))
                       and not d.startswith('.')]
    emotion_classes.sort()
    print(f"Found emotion classes: {emotion_classes}")

    for emotion in emotion_classes:
        emotion_dir = os.path.join(DATASET_PATH, emotion)
        wav_files = [f for f in os.listdir(emotion_dir) if f.endswith('.wav')]
        print(f"  Processing '{emotion}': {len(wav_files)} files...")
        count = 0
        for fname in wav_files:
            fpath = os.path.join(emotion_dir, fname)
            feats = extract_features(fpath)
            if feats is not None:
                features_list.append(feats)
                labels.append(emotion)
                count += 1
        print(f"    -> {count} files processed successfully")

    return np.array(features_list), np.array(labels)


def train():
    print("=" * 50)
    print("Voice Emotion Model Training")
    print("=" * 50)

    print("\n[1/4] Loading dataset and extracting features...")
    X, y = load_dataset()
    print(f"\nTotal samples: {len(X)}")
    print(f"Feature vector size: {X.shape[1]}")

    print("\n[2/4] Encoding labels...")
    le = LabelEncoder()
    y_encoded = le.fit_transform(y)
    print(f"Classes: {list(le.classes_)}")

    print("\n[3/4] Training Random Forest classifier...")
    X_train, X_test, y_train, y_test = train_test_split(
        X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
    )
    print(f"  Train samples: {len(X_train)}, Test samples: {len(X_test)}")

    clf = RandomForestClassifier(
        n_estimators=200,
        max_depth=None,
        min_samples_split=2,
        random_state=42,
        n_jobs=-1
    )
    clf.fit(X_train, y_train)

    y_pred = clf.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"\n  Test Accuracy: {accuracy * 100:.2f}%")
    print("\n  Classification Report:")
    print(classification_report(y_test, y_pred, target_names=le.classes_))

    print("[4/4] Saving model and label encoder...")
    joblib.dump(clf, MODEL_PATH)
    joblib.dump(le, LABEL_ENCODER_PATH)
    print(f"  Model saved to: {MODEL_PATH}")
    print(f"  Label encoder saved to: {LABEL_ENCODER_PATH}")
    print("\n✅ Training complete!")


if __name__ == "__main__":
    train()
