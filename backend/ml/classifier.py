import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.feature_selection import SelectFromModel
import joblib
import warnings
warnings.filterwarnings('ignore')

df = pd.read_csv("enhanced_features.csv")

reliable_features = [
    'surface_area', 'volume', 'num_faces', 'num_edges', 'num_vertices',
    'bbox_volume', 'bbox_area', 'convex_volume', 'watertight', 'euler_number',
    'aspect_ratio_max', 'aspect_ratio_mid', 'compactness', 'sa_vol_ratio',
    'convexity_ratio'
]

features_to_remove = ['sphericity', 'face_area_mean', 'face_area_std', 'face_area_skew', 
                     'degenerate_faces', 'normal_std', 'curvature_mean', 'curvature_std',
                     'symmetry_x', 'symmetry_y', 'face_density', 'vertex_density']

feature_columns = [col for col in reliable_features if col not in features_to_remove]
X = df[feature_columns]
y = df['label']


X = X.fillna(0)
X = X.replace([np.inf, -np.inf], 0)

le = LabelEncoder()
y_encoded = le.fit_transform(y)

print(f"\nLabel mapping:")
for i, class_name in enumerate(le.classes_):
    print(f"  {class_name}: {i}")

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)
X_train, X_test, y_train, y_test = train_test_split(
    X_scaled, y_encoded, 
    test_size=0.2, 
    random_state=42, 
    stratify=y_encoded
)

print(f"\nTraining set: {X_train.shape[0]} samples")
print(f"Test set: {X_test.shape[0]} samples")

#trying classifiers
classifiers = {
    'Random Forest': RandomForestClassifier(
        n_estimators=100,  
        max_depth=10,      
        min_samples_split=10,  
        min_samples_leaf=4,    
        random_state=42,
        class_weight='balanced'
    ),
    'Gradient Boosting': GradientBoostingClassifier(
        n_estimators=100,  
        max_depth=6,       
        learning_rate=0.05,
        random_state=42
    ),
     'SVM': SVC(
        kernel='rbf',
        C=1.0,
        gamma='scale',
        random_state=42,
        class_weight='balanced'
    )
}


best_score = 0
best_classifier = None
best_name = ""

print("\n" + "="*60)
print("comparing classifiers:")
print("="*60)

for name, clf in classifiers.items():
    print(f"\n{name}:")
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_scores = cross_val_score(clf, X_train, y_train, cv=cv, scoring='accuracy')
    
    print(f"Cross val accuracy: {cv_scores.mean()}")
    
    clf.fit(X_train, y_train)
    y_pred = clf.predict(X_test)
    test_accuracy = accuracy_score(y_test, y_pred)
    
    print(f"Test accuracy: {test_accuracy}")
    
    if test_accuracy > best_score:
        best_score = test_accuracy
        best_classifier = clf
        best_name = name

print(f"\nbest classifier: {best_name} (Accuracy: {best_score})")

if hasattr(best_classifier, 'feature_importances_'):
    importances = best_classifier.feature_importances_
    feature_importance_df = pd.DataFrame({'feature': feature_columns,'importance': importances}).sort_values('importance', ascending=False)
    
    print(f"\ntop 15 feature importances:")
    print(feature_importance_df.head(15).to_string(index=False))

y_pred_best = best_classifier.predict(X_test)
print(classification_report(y_test, y_pred_best, target_names=le.classes_))

cm = confusion_matrix(y_test, y_pred_best)
print(pd.DataFrame(cm, index=le.classes_, columns=le.classes_))


if hasattr(best_classifier, 'feature_importances_'):
    selector = SelectFromModel(best_classifier, prefit=True, threshold='median')
    X_train_selected = selector.transform(X_train)
    X_test_selected = selector.transform(X_test)

    best_classif = type(best_classifier)(**best_classifier.get_params())
    best_classif.fit(X_train_selected, y_train)
    y_pred_selected = best_classif.predict(X_test_selected)

    selected_accuracy = accuracy_score(y_test, y_pred_selected)
    print(f"Accuracy with feature selection: {selected_accuracy}")

joblib.dump(best_classifier, "ml/enhanced_shape_classifier.joblib")
joblib.dump(le, "ml/enhanced_label_encoder.joblib")
joblib.dump(scaler, "ml/enhanced_feature_scaler.joblib")
joblib.dump(feature_columns, "ml/feature_columns.joblib")

print(f"Final model: {best_name}")
print(f"Test accuracy: {best_score}")
print(f"Classes ({len(le.classes_)}): {list(le.classes_)}")
