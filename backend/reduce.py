import io
import json
import pathlib
import sqlite3
import os

import numpy as np
from sklearn.decomposition import PCA
import umap

DB_PATH = os.path.join(os.path.dirname(__file__), "embeddings.db")
OUTPUT_PATH = pathlib.Path(__file__).parent.parent / "frontend" / "public" / "data.json"

PCA_COMPONENTS = 50
RANDOM_STATE = 42


def load_embeddings(conn: sqlite3.Connection) -> tuple[list[str], list[str], np.ndarray]:
    rows = conn.execute("SELECT word, category, embedding FROM embeddings ORDER BY word").fetchall()
    if not rows:
        raise RuntimeError("No embeddings found in database. Run embed.py first.")
    words = [r[0] for r in rows]
    categories = [r[1] for r in rows]
    X = np.stack([np.load(io.BytesIO(r[2])) for r in rows])
    return words, categories, X


def main() -> None:
    conn = sqlite3.connect(DB_PATH)
    print("Loading embeddings from database...")
    words, categories, X = load_embeddings(conn)
    conn.close()
    print(f"Loaded {len(words)} embeddings with shape {X.shape}")

    print(f"Running PCA: {X.shape[1]} → {PCA_COMPONENTS} dims...")
    pca = PCA(n_components=PCA_COMPONENTS, random_state=RANDOM_STATE)
    X_pca = pca.fit_transform(X)
    variance_explained = pca.explained_variance_ratio_.sum()
    print(f"PCA explains {variance_explained:.1%} of variance")

    # output_metric="haversine" makes UMAP embed directly onto a sphere (S² manifold).
    # The output is (lat, lon) in radians; we convert to Cartesian (x,y,z) on the unit sphere.
    print("Running UMAP with spherical output (haversine metric, this takes ~60s)...")
    reducer = umap.UMAP(
        n_components=2,
        n_neighbors=15,
        min_dist=0.05,
        metric="cosine",
        output_metric="haversine",
        random_state=RANDOM_STATE,
        verbose=True,
    )
    X_sphere_2d = reducer.fit_transform(X_pca)  # shape (N, 2): (lat, lon) in radians
    print(f"UMAP done. Shape: {X_sphere_2d.shape}")

    # Convert spherical (lat, lon) → Cartesian (x, y, z) on unit sphere
    lat = X_sphere_2d[:, 0]
    lon = X_sphere_2d[:, 1]
    x = np.sin(lat) * np.cos(lon)
    y = np.sin(lat) * np.sin(lon)
    z = np.cos(lat)

    data = [
        {
            "word": words[i],
            "category": categories[i],
            "x": float(x[i]),
            "y": float(y[i]),
            "z": float(z[i]),
        }
        for i in range(len(words))
    ]

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(json.dumps(data, indent=2))
    print(f"Exported {len(data)} points to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
