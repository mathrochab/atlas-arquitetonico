"""Add one reviewed submission to a private Atlas deployment directory."""
import argparse
import base64
from datetime import date
from io import BytesIO
import json
import math
from pathlib import Path
import re
from tempfile import TemporaryDirectory

from PIL import Image

CATALOG_PREFIX = "const publishedProjects = "
LIMITS = {
    "name": 120, "architect": 160, "studio": 120, "type": 80,
    "location": 160, "context": 1200, "decisions": 1600, "learning": 1200, "tags": 200,
}

def clean_text(value, limit, required=True):
    if not isinstance(value, str) or len(value.strip()) > limit or (required and not value.strip()):
        raise ValueError("Campo de texto obrigatório ou fora do limite.")
    return value.strip()

def approve(site, submission, slug, lat, lon):
    if not re.fullmatch(r"[a-z][a-z0-9]*(?:-[a-z0-9]+)*", slug):
        raise ValueError("Use um identificador com letras minúsculas, números e hífens.")
    if not (math.isfinite(lat) and math.isfinite(lon) and -90 < lat < 90 and -180 <= lon <= 180):
        raise ValueError("Coordenadas inválidas. Informe apenas o centro da cidade.")
    if submission.stat().st_size > 12 * 1024 * 1024:
        raise ValueError("Ficha acima do limite de 12 MB.")
    data = json.loads(submission.read_text(encoding="utf-8"))
    form = data["project"]
    if data["version"] != 1 or form["built"] is not True or form["authorized"] is not True:
        raise ValueError("A ficha deve corresponder a uma obra construída com fotos autorizadas.")
    if type(form["year"]) is not int or not 1800 <= form["year"] <= date.today().year:
        raise ValueError("Ano de conclusão inválido.")
    if not isinstance(form["photos"], list) or not 1 <= len(form["photos"]) <= 4:
        raise ValueError("A ficha deve incluir entre uma e quatro fotos.")

    catalog = site / "catalog.js"
    records = json.loads(catalog.read_text(encoding="utf-8").strip().removeprefix(CATALOG_PREFIX).removesuffix(";"))
    if any(record["ix"] == slug for record in records):
        raise ValueError("Já existe uma obra com esse identificador.")
    record = {key: clean_text(form.get(key, ""), limit, key not in ("learning", "tags"))
              for key, limit in LIMITS.items()}
    record.update(ix=slug, lat=lat, lon=lon, year=form["year"], loc=record.pop("location"), photos=[])

    with TemporaryDirectory(dir=site) as staging:
        for index, photo in enumerate(form["photos"], 1):
            prefix = "data:image/webp;base64,"
            if not photo["data"].startswith(prefix):
                raise ValueError("Formato de foto inválido. Use a ficha exportada pelo Atlas.")
            binary = base64.b64decode(photo["data"].removeprefix(prefix), validate=True)
            with Image.open(BytesIO(binary), formats=["WEBP"]) as image:
                if max(image.size) > 1600 or getattr(image, "is_animated", False):
                    raise ValueError("Dimensões ou formato de foto inválidos.")
                image.convert("RGB").save(Path(staging) / f"{index}.webp", quality=85)
            record["photos"].append({
                "src": f"assets/obras/{slug}/{index}.webp",
                "alt": clean_text(photo["alt"], 180),
                "credit": clean_text(photo["credit"], 180),
            })
        images = site / "assets" / "obras" / slug
        images.mkdir(parents=True, exist_ok=False)
        for image in Path(staging).iterdir():
            image.replace(images / image.name)
    pending = catalog.with_suffix(".tmp")
    pending.write_text(CATALOG_PREFIX + json.dumps([*records, record], indent=2, ensure_ascii=True) + ";\n")
    pending.replace(catalog)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site", type=Path, help="Pasta privada de publicação contendo catalog.js.")
    parser.add_argument("submission", type=Path)
    parser.add_argument("--slug", required=True)
    parser.add_argument("--city-center", type=float, nargs=2, required=True, metavar=("LAT", "LON"))
    args = parser.parse_args()
    try:
        approve(args.site, args.submission, args.slug, *args.city_center)
    except (ValueError, KeyError, TypeError, OSError) as error:
        parser.exit(1, f"Ficha recusada: {error}\n")
    print(f"Obra incorporada ao catálogo local: {args.slug}")
