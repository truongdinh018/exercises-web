#!/usr/bin/env python3
"""Regenerate Vietnamese exercise names with consistent gym terminology."""
import importlib.util
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CACHE_PATH = ROOT / "generated/phrase-cache.json"
DATASET = ROOT / "public/dataset/data/exercises.json"
DICT_PATH = ROOT / "scripts/fitness-names-vi.json"

spec = importlib.util.spec_from_file_location(
    "offline_finish_vi", ROOT / "scripts/offline-finish-vi.py"
)
offline_module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(offline_module)
NAME_OVERRIDES = offline_module.NAME_OVERRIDES

VI = re.compile(
    r"[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]",
    re.I,
)

_dict = json.loads(DICT_PATH.read_text(encoding="utf-8"))
WORD_MAP = {k.lower(): v for k, v in _dict.get("words", {}).items() if v != ""}
EXTRA_PHRASES = list(_dict.get("phrases", {}).items())
EXTRA_SPECIALS = _dict.get("specials", {})

KEEP_EN = {
    "squat", "deadlift", "curl", "press", "row", "fly", "pullover", "plank", "burpee",
    "snatch", "clean", "jerk", "pulldown", "pushdown", "kickback", "preacher", "split",
    "hack", "front", "decline", "incline", "muscle-up", "muscle", "rollout", "hyperextension",
    "good", "morning", "lat", "pike", "pistol", "donkey", "rocking", "smith", "drop",
    "crossover", "cross-over", "v-up", "v-bar", "ez", "bosu", "stirrup", "pallof",
    "skull", "crusher", "upright", "windmill", "sumo", "rack", "pull", "push-up", "push",
    "chin-up", "chin", "dip", "flyes", "flye", "hiit", "pov", "v.", "v2", "v.2",
    "pull-through", "pushdown", "muscle-up", "dead", "bug", "sissy", "power", "clean",
    "frankenstein", "curtsey", "planche", "maltese", "inchworm", "sphinx", "kipping",
    "landmine", "otis", "skin", "cat", "spell", "caster", "isometric", "wipers",
}

PAREN_MAP = {
    "male": "nam",
    "female": "nữ",
    "with rope": "có dây thừng",
    "with rope attachment": "có dây thừng",
    "stirrups": "tay nắm stirrup",
    "bench leg": "chân trên ghế",
    "between benches": "giữa hai ghế",
    "on bar": "trên xà",
    "on stability ball": "trên bóng tập",
    "on exercise ball": "trên bóng tập",
    "on floor": "trên sàn",
    "legs up": "nâng chân",
    "bent knee": "gập gối",
    "straight arm": "tay thẳng",
    "back pov": "góc nhìn sau",
    "cross body": "chéo cơ thể",
    "squat style": "kiểu squat",
    "with arm blaster": "có tấm đỡ khuỷu tay",
    "with towel": "có khăn",
    "on knees": "gối chạm sàn",
    "on box": "trên hộp",
    "on knee": "trên gối",
    "leg straight": "chân thẳng",
    "both legs": "hai chân",
    "equipment": "máy tập",
    "sz-bar": "thanh SZ",
    "v-bar": "thanh V",
    "narrow parallel grip": "tay hẹp song song",
    "parallel grip": "tay song song",
    "wall": "tường",
}

PHRASES = [
    ("exercise ball", "bóng tập"),
    ("stability ball", "bóng tập"),
    ("medicine ball", "bóng y tế"),
    ("bosu ball", "bóng Bosu"),
    ("smith machine", "máy Smith"),
    ("trap bar", "tạ trap bar"),
    ("ez bar", "thanh EZ"),
    ("e-z bar", "thanh EZ"),
    ("sz-bar", "thanh SZ"),
    ("v-bar", "thanh V"),
    ("resistance band", "dây kháng lực"),
    ("body weight", "tự thân"),
    ("bodyweight", "tự thân"),
    ("arm blaster", "tấm đỡ khuỷu tay"),
    ("straight leg", "chân thẳng"),
    ("stiff leg", "chân thẳng"),
    ("single leg", "một chân"),
    ("one leg", "một chân"),
    ("one arm", "một tay"),
    ("one hand", "một tay"),
    ("two arm", "hai tay"),
    ("two legs", "hai chân"),
    ("two-one leg", "hai-một chân"),
    ("leg curl", "curl chân"),
    ("leg extension", "duỗi chân"),
    ("leg press", "đẩy chân"),
    ("leg raise", "nâng chân"),
    ("leg squat", "squat một chân"),
    ("calf raise", "nâng bắp chân"),
    ("calf press", "ép bắp chân"),
    ("calf stretch", "kéo giãn bắp chân"),
    ("hip raise", "nâng hông"),
    ("hip thrust", "đẩy hông"),
    ("hip extension", "duỗi hông"),
    ("hip adduction", "ép hông trong"),
    ("hip abduction", "dạng hông"),
    ("hip flexor", "gấp hông"),
    ("hamstring stretch", "kéo giãn gân kheo"),
    ("hamstring curl", "curl gân kheo"),
    ("triceps stretch", "kéo giãn tam đầu"),
    ("triceps extension", "duỗi tam đầu"),
    ("tricep extension", "duỗi tam đầu"),
    ("biceps curl", "curl nhị đầu"),
    ("bicep curl", "curl nhị đầu"),
    ("bench press", "đẩy ngực"),
    ("bench squat", "squat ghế tập"),
    ("chest press", "đẩy ngực"),
    ("chest dip", "nhún ngực"),
    ("chest fly", "fly ngực"),
    ("shoulder press", "ép vai"),
    ("lat pulldown", "lat pulldown"),
    ("preacher curl", "preacher curl"),
    ("concentration curl", "curl tập trung"),
    ("concentration extension", "duỗi tập trung"),
    ("hammer curl", "curl búa"),
    ("back extension", "duỗi lưng"),
    ("inverse leg curl", "curl chân ngược"),
    ("self assisted", "tự hỗ trợ"),
    ("good morning", "good morning"),
    ("sit-up", "ngồi dậy"),
    ("sit up", "ngồi dậy"),
    ("push-up", "chống đẩy"),
    ("push up", "chống đẩy"),
    ("pull-up", "hít xà"),
    ("pull up", "hít xà"),
    ("chin-up", "hít xà"),
    ("muscle up", "muscle-up"),
    ("muscle-up", "muscle-up"),
    ("jump squat", "squat bật nhảy"),
    ("split squat", "split squat"),
    ("front squat", "front squat"),
    ("hack squat", "hack squat"),
    ("overhead press", "ép qua đầu"),
    ("overhead triceps extension", "duỗi tam đầu qua đầu"),
    ("overhead tricep extension", "duỗi tam đầu qua đầu"),
    ("military press", "ép quân đội"),
    ("side-to-side", "hai bên"),
    ("side to side", "hai bên"),
    ("side bend", "nghiêng bên"),
    ("toe touch", "chạm ngón chân"),
    ("wide grip", "tay rộng"),
    ("wide-grip", "tay rộng"),
    ("close grip", "tay hẹp"),
    ("close-grip", "tay hẹp"),
    ("reverse grip", "tay ngược"),
    ("reverse-grip", "tay ngược"),
    ("narrow grip", "tay hẹp"),
    ("narrow pull-ups", "hít xà tay hẹp"),
    ("narrow pull up", "hít xà tay hẹp"),
    ("incline bench", "ghế nghiêng"),
    ("decline bench", "ghế decline"),
    ("on floor", "trên sàn"),
    ("heel touchers", "chạm gót"),
    ("russian twist", "xoay Nga"),
    ("mountain climber", "leo núi"),
    ("barbell", "tạ đòn"),
    ("dumbbell", "tạ đơn"),
    ("kettlebell", "tạ kettlebell"),
    ("leverage", "máy đòn bẩy"),
    ("lever", "máy đòn bẩy"),
    ("cable", "máy cáp"),
    ("band", "dây kháng lực"),
    ("weighted", "có tạ"),
    ("assisted", "hỗ trợ"),
    ("suspended", "trên dây treo"),
    ("standing", "đứng"),
    ("seated", "ngồi"),
    ("lying", "nằm"),
    ("kneeling", "quỳ"),
    ("hanging", "treo người"),
    ("incline", "nghiêng"),
    ("decline", "decline"),
    ("overhead", "qua đầu"),
    ("alternate", "luân phiên"),
    ("alternating", "luân phiên"),
    ("reverse", "ngược"),
    ("lateral", "bên"),
    ("front", "trước"),
    ("rear", "sau"),
    ("side", "bên"),
    ("twisting", "xoắn"),
    ("crossover", "chéo"),
    ("squat", "squat"),
    ("deadlift", "deadlift"),
    ("lunge", "chùng chân"),
    ("crunch", "gập bụng"),
    ("curl", "curl"),
    ("press", "ép"),
    ("row", "row"),
    ("fly", "fly"),
    ("pullover", "pullover"),
    ("dip", "nhún"),
    ("raise", "nâng"),
    ("extension", "duỗi"),
    ("stretch", "kéo giãn"),
    ("shrug", "nhún vai"),
    ("rollout", "rollout"),
    ("preacher", "preacher"),
    ("hamstring", "gân kheo"),
    ("hamstrings", "gân kheo"),
    ("triceps", "tam đầu"),
    ("tricep", "tam đầu"),
    ("biceps", "nhị đầu"),
    ("bicep", "nhị đầu"),
    ("shoulder", "vai"),
    ("shoulders", "vai"),
    ("glute", "mông"),
    ("glutes", "mông"),
    ("abs", "cơ bụng"),
    ("chest", "ngực"),
    ("back", "lưng"),
    ("neck", "cổ"),
    ("wrist", "cổ tay"),
    ("wrists", "cổ tay"),
    ("knee", "gối"),
    ("knees", "gối"),
    ("leg", "chân"),
    ("legs", "chân"),
    ("arm", "tay"),
    ("arms", "tay"),
    ("hand", "tay"),
    ("hands", "tay"),
    ("foot", "bàn chân"),
    ("feet", "bàn chân"),
    ("toe", "ngón chân"),
    ("toes", "ngón chân"),
    ("hip", "hông"),
    ("hips", "hông"),
    ("calf", "bắp chân"),
    ("calves", "bắp chân"),
    ("prone", "nằm sấp"),
    ("supine", "nằm ngửa"),
    ("floor", "sàn"),
    ("bench", "ghế tập"),
    ("smith", "máy Smith"),
    ("rope", "dây thừng"),
    ("burpee", "burpee"),
    ("plank", "plank"),
    ("hyperextension", "hyperextension"),
    ("step-up", "bước lên"),
    ("step up", "bước lên"),
    ("jump", "nhảy"),
    ("jumps", "nhảy"),
    ("walk", "đi bộ"),
    ("run", "chạy"),
    ("bike", "xe đạp"),
    ("wheel", "bánh xe"),
    ("roller", "con lăn"),
    ("sled", "máy kéo"),
    ("bridge", "bridge"),
    ("kick", "đá"),
    ("twist", "xoắn"),
    ("rotation", "xoay"),
    ("concentration", "tập trung"),
    ("horizontal", "ngang"),
    ("vertical", "dọc"),
    ("narrow stance", "tư thế hẹp"),
    ("wide stance", "tư thế rộng"),
    ("narrow", "hẹp"),
    ("wide", "rộng"),
    ("straight", "thẳng"),
    ("bent", "gập"),
    ("fixed", "cố định"),
    ("elevated", "nâng cao"),
    ("diagonal", "chéo"),
    ("circular", "vòng tròn"),
    ("behind neck", "sau gáy"),
    ("high pulley", "ròng rọc cao"),
    ("low pulley", "ròng rọc thấp"),
    ("triceps pushdown", "pushdown tam đầu"),
    ("tricep pushdown", "pushdown tam đầu"),
    ("yoga pose", "tư thế yoga"),
    ("butterfly yoga pose", "Tư thế yoga bướm"),
    ("arm slingers", "treo tay slinger"),
    ("with arm blaster", "có tấm đỡ khuỷu tay"),
    ("with support", "có hỗ trợ"),
    ("with strap", "có dây đai"),
    ("farmers walk", "đi bộ farmer"),
    ("bear crawl", "bò gấu"),
    ("high bar", "tạ cao"),
    ("l-pull-up", "L-pull-up"),
    ("french press", "French press"),
    ("45°", "45°"),
    ("45в°", "45°"),
    *EXTRA_PHRASES,
]

SPECIALS = {
    **EXTRA_SPECIALS,
    "3/4 sit-up": "Ngồi dậy 3/4",
    "45° side bend": "Nghiêng bên 45°",
    "all fours squad stretch": "Kéo giãn tư thế bò",
    "alternate heel touchers": "Chạm gót luân phiên",
    "alternate lateral pulldown": "Lat pulldown luân phiên",
    "ankle circles": "Xoay mắt cá chân",
    "air bike": "Xe đạp tại chỗ",
    "band stiff leg deadlift": "Deadlift chân thẳng dây kháng lực",
    "band straight leg deadlift": "Deadlift chân thẳng dây kháng lực",
    "band single leg split squat": "Split squat một chân dây kháng lực",
    "band squat": "Squat dây kháng lực",
    "barbell bench press": "Đẩy ngực tạ đòn",
    "biceps leg concentration curl": "Curl tập trung chân nhị đầu",
    "biceps narrow pull-ups": "Hít xà tay hẹp nhị đầu",
    "chair leg extended stretch": "Kéo giãn duỗi chân trên ghế",
    "flexion leg sit up (bent knee)": "Ngồi dậy gập chân (gập gối)",
    "flexion leg sit up (straight arm)": "Ngồi dậy gập chân (tay thẳng)",
    "hanging leg hip raise": "Nâng hông treo chân",
    "hanging straight twisting leg hip raise": "Nâng hông xoắn treo chân thẳng",
    "self assisted inverse leg curl": "Curl chân ngược tự hỗ trợ",
    "self assisted inverse leg curl (on floor)": "Curl chân ngược tự hỗ trợ (trên sàn)",
    "sled 45° calf press": "Ép bắp chân máy kéo 45°",
    "sled 45в° calf press": "Ép bắp chân máy kéo 45°",
    "sled 45° leg press": "Đẩy chân máy kéo 45°",
    "sled 45в° leg press": "Đẩy chân máy kéo 45°",
    "sled 45° leg press (back pov)": "Đẩy chân máy kéo 45° (góc nhìn sau)",
    "sled 45в° leg press (back pov)": "Đẩy chân máy kéo 45° (góc nhìn sau)",
    "sled 45° leg wide press": "Ép chân rộng máy kéo 45°",
    "sled 45в° leg wide press": "Ép chân rộng máy kéo 45°",
    "barbell standing leg calf raise": "Nâng bắp chân đứng tạ đòn",
    "barbell standing rocking leg calf raise": "Nâng bắp chân rocking đứng tạ đòn",
    "exercise ball back extension with arms extended": "Duỗi lưng bóng tập (cánh tay dang rộng)",
    "exercise ball back extension with hands behind head": "Duỗi lưng bóng tập (tay đặt sau đầu)",
    "exercise ball seated triceps stretch": "Kéo giãn tam đầu ngồi bóng tập",
    "exercise ball seated hamstring stretch": "Kéo giãn gân kheo ngồi bóng tập",
    "side-to-side chin": "Hít xà hai bên",
    "side-to-side toe touch (male)": "Chạm ngón chân hai bên (nam)",
    "wrist circles": "Xoay cổ tay",
    "world greatest stretch": "Động tác kéo giãn toàn thân",
    "cycle cross trainer": "Máy tập chéo",
    "stationary bike walk": "Đi bộ trên xe đạp tĩnh",
    "stationary bike run v. 3": "Chạy trên xe đạp tĩnh v.3",
    "ski ergometer": "Máy ski ergometer",
    "farmers walk": "Đi bộ farmer",
    "bear crawl": "Bò gấu",
    "power clean": "Power clean",
    "flutter kicks": "Đá chân liên tục",
    "wind sprints": "Chạy nước rút ngắn",
    "lever alternating narrow grip seated row": "Row ngồi luân phiên tay hẹp máy đòn bẩy",
    "assisted prone rectus femoris stretch": "Kéo giãn cơ đùi thẳng nằm sấp có hỗ trợ",
    "assisted seated pectoralis major stretch with stability ball": "Kéo giãn cơ ngực lớn ngồi có hỗ trợ (bóng tập)",
    "astride jumps (male)": "Nhảy dang chân (nam)",
    "back and forth step": "Bước tiến lui",
    "back pec stretch": "Kéo giãn ngực lưng",
    "balance board": "Ván cân bằng",
    "band horizontal pallof press": "Pallof press ngang dây kháng lực",
    "band pull through": "Pull-through dây kháng lực",
    "band push sit-up": "Ngồi dậy đẩy dây kháng lực",
    "band vertical pallof press": "Pallof press dọc dây kháng lực",
    "barbell clean and press": "Clean và press tạ đòn",
    "barbell clean-grip front squat": "Front squat cầm clean tạ đòn",
    "barbell one arm snatch": "Snatch một tay tạ đòn",
    "barbell rack pull": "Rack pull tạ đòn",
    "barbell standing wide military press": "Ép quân đội tay rộng đứng tạ đòn",
    "barbell wide bench press": "Đẩy ngực tay rộng tạ đòn",
    "barbell wide reverse grip bench press": "Đẩy ngực tay ngược rộng tạ đòn",
    "barbell wide squat": "Squat rộng tạ đòn",
    "basic toe touch (male)": "Chạm ngón chân cơ bản (nam)",
    "body-up": "Nâng thân",
    "bottoms-up": "Lòng bàn tay hướng lên",
    "butt-ups": "Gập mông",
    "cocoons": "Cuộn nhộng",
    "curl-up": "Gập cuộn",
    "curtsey squat": "Curtsy squat",
    "dead bug": "Dead bug",
    "elevator": "Leo thang tập",
    "finger curls": "Curl ngón tay",
    "flag": "Thế cờ",
    "frankenstein squat": "Frankenstein squat",
    "frog planche": "Planche ếch",
    "full maltese": "Maltese toàn thân",
    "full planche": "Planche toàn thân",
    "gironda sternum chin": "Hít xà sternum kiểu Gironda",
    "gorilla chin": "Hít xà gorilla",
    "handstand": "Trứng chóng tay",
    "inchworm": "Sâu róm",
    "inchworm v. 2": "Sâu róm v.2",
    "inverted row": "Row ngược",
    "inverted row v. 2": "Row ngược v.2",
    "isometric wipers": "Isometric wipers",
    "kipping muscle up": "Muscle-up kipping",
    "landmine 180": "Landmine 180",
    "lean planche": "Planche nghiêng",
    "left hook. boxing": "Móc trái boxing",
    "london bridge": "Bridge London",
    "march sit (wall)": "Ngồi đi bộ tại chỗ (tường)",
    "muscle up": "Muscle-up",
    "otis up": "Otis up",
    "pelvic tilt": "Nghiêng chậu",
    "pelvic tilt into bridge": "Nghiêng chậu kết hợp bridge",
    "potty squat": "Squat potty",
    "power point plank": "Plank power point",
    "quads": "Cơ đùi",
    "rear decline bridge": "Bridge decline sau",
    "russian twist": "Xoay Nga",
    "shoulder tap": "Chạm vai",
    "sissy squat": "Sissy squat",
    "skater hops": "Nhảy skater",
    "ski step": "Bước ski",
    "skin the cat": "Skin the cat",
    "snatch pull": "Snatch pull",
    "spell caster": "Spell caster",
    "sphinx": "Tư thế sphinx",
    "split squats": "Split squat",
    "squat jerk": "Squat jerk",
    "straddle maltese": "Maltese dang chân",
    "straddle planche": "Planche dang chân",
    "cable judo flip": "Judo flip máy cáp",
    "cable pull through (with rope)": "Pull-through máy cáp (có dây thừng)",
    "cable thibaudeau kayak row": "Row kayak Thibaudeau máy cáp",
    "cable twisting pull": "Kéo xoắn máy cáp",
    "calf push stretch with hands against wall": "Kéo giãn đẩy bắp chân tựa tường",
    "captains chair straight leg raise": "Nâng chân thẳng ghế captain",
    "chin-ups (narrow parallel grip)": "Hít xà tay hẹp song song",
    "dumbbell clean": "Clean tạ đơn",
    "dumbbell lying external shoulder rotation": "Xoay vai ngoài nằm tạ đơn",
    "dumbbell lying wide curl": "Curl rộng nằm tạ đơn",
    "dumbbell neutral grip bench press": "Đẩy ngực tay trung tính tạ đơn",
    "dumbbell one arm snatch": "Snatch một tay tạ đơn",
    "dumbbell pronate-grip triceps extension": "Duỗi tam đầu tay sấp tạ đơn",
    "dumbbell push press": "Push press tạ đơn",
    "dumbbell revers grip biceps curl": "Curl nhị đầu tay ngược tạ đơn",
    "barbell rack pull": "Rack pull tạ đòn",
    "dumbbell push press": "Push press tạ đơn",
    "dumbbell sumo pull through": "Sumo pull-through tạ đơn",
    "kettlebell double push press": "Push press hai tay tạ kettlebell",
    "kettlebell one arm push press": "Push press một tay tạ kettlebell",
    "kettlebell sumo high pull": "Sumo high pull tạ kettlebell",
    "leg pull in flat bench": "Kéo chân trên ghế phẳng",
    "medicine ball chest push from 3 point stance": "Đẩy ngực bóng y tế (tư thế 3 điểm)",
    "medicine ball chest push multiple response": "Đẩy ngực bóng y tế (nhiều lần)",
    "medicine ball chest push single response": "Đẩy ngực bóng y tế (một lần)",
    "medicine ball chest push with run release": "Đẩy ngực bóng y tế kèm chạy",
    "pull-in (on stability ball)": "Pull-in (trên bóng tập)",
    "push and pull bodyweight": "Đẩy kéo tự thân",
    "push to run": "Đẩy chuyển sang chạy",
    "side push neck stretch": "Kéo giãn cổ đẩy bên",
    "side wrist pull stretch": "Kéo giãn cổ tay kéo bên",
    "snatch pull": "Snatch pull",
    "curtsey squat": "Squat chào",
    "london bridge": "Cầu London",
    "landmine 180": "Landmine xoay 180",
    "isometric wipers": "Gạt chân isometric",
    "cable concentration curl": "Curl tập trung máy cáp",
    "barbell high bar squat": "High bar squat tạ đòn",
    "l-pull-up": "L-pull-up",
    "ez bar standing french press": "French press đứng thanh EZ",
    "rear decline bridge": "Bridge decline phía sau",
}

EQUIPMENT = {
    "tạ đòn", "tạ đơn", "máy cáp", "dây kháng lực", "tạ kettlebell", "thanh EZ",
    "thanh SZ", "thanh V", "máy Smith", "máy đòn bẩy", "bóng tập", "bóng Bosu",
    "tự thân", "dây thừng", "tạ trap bar", "bóng y tế", "máy kéo",
}

STOPWORDS = {
    "with", "on", "the", "a", "an", "and", "to", "of", "at", "in", "by", "from",
    "using", "into", "while", "during", "without", "against", "through", "between",
    "under", "over", "up", "down", "full", "range", "motion", "v", "v.", "version",
    "attachment", "handle", "handles", "machine", "ball", "group", "squad", "all",
    "fours", "alternate", "alternating", "male", "female", "equipment", "style",
    "point", "multiple", "single", "response", "release", "other", "each", "per",
}


def normalize_source(name: str) -> str:
    name = name.replace("в°", "°")
    name = re.sub(r"\s+", " ", name).strip()
    return name


def capitalize_vi(text: str) -> str:
    text = re.sub(r"\s+", " ", text).strip()
    if not text:
        return text
    return text[0].upper() + text[1:]


def translate_word(word: str) -> str:
    w = word.lower().strip("-.,/")
    if not w or w in STOPWORDS:
        return ""
    if w in KEEP_EN:
        return w
    if w in WORD_MAP:
        return WORD_MAP[w]
    if VI.search(word):
        return word
    return word


def translate_paren(content: str) -> str:
    key = content.strip().lower()
    if key in PAREN_MAP:
        return PAREN_MAP[key]
    translated = translate_core(key)
    return translated or content


def translate_core(name: str) -> str:
    s = normalize_source(name.lower())

    paren = ""
    match = re.search(r"\(([^)]+)\)", s)
    if match:
        paren = f" ({translate_paren(match.group(1))})"
        s = (s[: match.start()] + s[match.end() :]).strip()
        s = re.sub(r"\s+", " ", s)

    if s in SPECIALS:
        return SPECIALS[s] + (paren if paren and paren not in SPECIALS[s] else "")

    modifier_paren = ""
    modifier_phrases = [
        ("with arms extended", "cánh tay dang rộng"),
        ("with hands behind head", "tay đặt sau đầu"),
        ("with knees off floor", "gối không chạm sàn"),
        ("with rotation", "có xoay"),
        ("with hands against wall", "tay tựa tường"),
    ]
    for modifier_en, modifier_vi in sorted(modifier_phrases, key=lambda item: -len(item[0])):
        if s.endswith(modifier_en):
            modifier_paren = f" ({modifier_vi})"
            s = s[: -len(modifier_en)].strip()
            break

    result = s
    for en, vi in sorted(PHRASES, key=lambda item: -len(item[0])):
        if " " in en or "-" in en:
            pattern = re.escape(en)
        else:
            pattern = rf"\b{re.escape(en)}\b"
        result = re.sub(pattern, f"§{vi}§", result, flags=re.I)

    tokens: list[str] = []
    for chunk in result.split("§"):
        chunk = chunk.strip()
        if not chunk:
            continue
        if VI.search(chunk):
            tokens.append(chunk)
            continue
        for word in chunk.split():
            translated = translate_word(word)
            if translated:
                tokens.append(translated)

    equipment = [token for token in tokens if token in EQUIPMENT]
    movement = [token for token in tokens if token not in EQUIPMENT]

    if not movement and not equipment:
        movement = tokens

    name_vi = " ".join(movement + equipment) + modifier_paren + paren
    name_vi = re.sub(r"\s+", " ", name_vi).strip(" -")
    return capitalize_vi(name_vi)


def cleanup_name(name_vi: str) -> str:
    fixes = [
        (r"^(bài tập|Bài tập|bài)\s+", ""),
        ("quả bóng tập thể dục", "bóng tập"),
        ("băng ghế dự bị", "ghế tập"),
        ("nhà truyền giáo", "preacher"),
        ("nhà thuyết giáo", "preacher"),
        ("báo chí", "ép"),
        ("máy máy cáp", "máy cáp"),
        ("45в°", "45°"),
        ("Self hỗ trợ", "Tự hỗ trợ"),
        ("Concentration curl", "Curl tập trung"),
        ("concentration curl", "curl tập trung"),
        (" leg ", " chân "),
        (" leg", " chân"),
        ("Nar row", "Hẹp"),
        ("nar row", "hẹp"),
        ("squat ting", "squat"),
        ("ged diagonal", "chéo"),
        ("p lat form", "platform"),
        ("oid kéo", "kéo"),
        ("Bên bên", "Hai bên"),
        ("bên bên", "hai bên"),
        (" behind ", " phía sau "),
        ("Behind ", "Phía sau "),
        ("High pulley", "Ròng rọc cao"),
        ("high pulley", "ròng rọc cao"),
        ("Butter fly", "Butterfly"),
        ("khuỷu tay )", "khuỷu tay)"),
        ("tấm đỡ khuỷu tay )", "tấm đỡ khuỷu tay)"),
        ("Tay tand", "Trứng chóng tay"),
        (" curl s", " curl"),
        (" hít xà s", " hít xà"),
        ("  ", " "),
    ]
    for old, new in fixes:
        if old.startswith("^") or old.startswith("("):
            name_vi = re.sub(old, new, name_vi, flags=re.I)
        else:
            name_vi = name_vi.replace(old, new)
    name_vi = re.sub(r"\s+", " ", name_vi).strip()
    return capitalize_vi(name_vi)


def main():
    cache = json.loads(CACHE_PATH.read_text(encoding="utf-8"))
    cache.setdefault("names", {})
    exercises = json.loads(DATASET.read_text(encoding="utf-8"))
    all_names = sorted({exercise["name"] for exercise in exercises})

    updated = 0
    for name in all_names:
        source = normalize_source(name)
        if source in NAME_OVERRIDES:
            vi = NAME_OVERRIDES[source]
        elif name in NAME_OVERRIDES:
            vi = NAME_OVERRIDES[name]
        elif source in SPECIALS:
            vi = SPECIALS[source]
        else:
            vi = translate_core(source)
        vi = cleanup_name(vi)
        if cache["names"].get(name) != vi:
            cache["names"][name] = vi
            updated += 1

    CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Normalized {updated}/{len(all_names)} exercise names")


if __name__ == "__main__":
    main()
