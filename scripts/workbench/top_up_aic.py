from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts' / 'workbench'))
from expand_catalog import Catalogue, import_aic  # noqa: E402

cat = Catalogue()
import_aic(cat, 400)
cat.finish()
