import json
from pathlib import Path
from tvb.datatypes.connectivity import Connectivity


def main():
    conn = Connectivity.from_file()
    payload = {
        "region_labels": [str(label) for label in conn.region_labels],
        "weights": conn.weights.tolist(),
        "tract_lengths": conn.tract_lengths.tolist(),
    }
    text = json.dumps(payload)

    out_dir = Path("data")
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "connectivity.json").write_text(text, encoding="utf-8")
    (out_dir / "connectivity.data.js").write_text(
        f"window.TVB_CONNECTIVITY = {text};\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
