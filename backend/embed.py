import io
import sqlite3
import os
from concurrent.futures import ThreadPoolExecutor, as_completed

import numpy as np
from dotenv import load_dotenv
from openai import OpenAI
from tqdm import tqdm

from words import get_words

load_dotenv()

DB_PATH = os.path.join(os.path.dirname(__file__), "embeddings.db")
BATCH_SIZE = 100
MAX_WORKERS = 20


def init_db(conn: sqlite3.Connection) -> None:
    conn.execute("""
        CREATE TABLE IF NOT EXISTS embeddings (
            word TEXT PRIMARY KEY,
            category TEXT NOT NULL,
            embedding BLOB NOT NULL
        )
    """)
    conn.commit()


def serialize(vector: np.ndarray) -> bytes:
    buf = io.BytesIO()
    np.save(buf, vector)
    return buf.getvalue()


def embed_batch(client: OpenAI, batch: list[dict]) -> list[tuple[str, str, bytes]]:
    texts = [item["word"] for item in batch]
    response = client.embeddings.create(model="text-embedding-3-small", input=texts)
    return [
        (batch[i]["word"], batch[i]["category"], serialize(np.array(response.data[i].embedding, dtype=np.float32)))
        for i in range(len(batch))
    ]


def main() -> None:
    client = OpenAI(max_retries=3)
    conn = sqlite3.connect(DB_PATH)
    init_db(conn)

    words = get_words()
    existing = {row[0] for row in conn.execute("SELECT word FROM embeddings")}
    to_embed = [w for w in words if w["word"] not in existing]

    if not to_embed:
        print(f"All {len(words)} words already embedded.")
        conn.close()
        return

    print(f"Embedding {len(to_embed)} words ({len(existing)} already done)...")

    batches = [to_embed[i : i + BATCH_SIZE] for i in range(0, len(to_embed), BATCH_SIZE)]
    results: list[tuple[str, str, bytes]] = []

    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        futures = {executor.submit(embed_batch, client, batch): batch for batch in batches}
        for future in tqdm(as_completed(futures), total=len(futures), unit="batch"):
            results.extend(future.result())

    conn.executemany("INSERT OR REPLACE INTO embeddings VALUES (?,?,?)", results)
    conn.commit()
    conn.close()
    print(f"Done. {len(results)} embeddings saved to {DB_PATH}")


if __name__ == "__main__":
    main()
