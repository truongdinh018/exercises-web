#!/usr/bin/env python3
"""Complete remaining VI translations offline (no API)."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CACHE_PATH = ROOT / "generated/phrase-cache.json"
DICT_PATH = ROOT / "scripts/fitness-dict-vi.json"
EXTRA_BATCH = ROOT / "scripts/extra-steps-batch.json"
DATASET = ROOT / "public/dataset/data/exercises.json"

VI = re.compile(r"[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]", re.I)

# Extra phrase mappings for remaining steps
EXTRA_STEPS = {
    "Adjust the dip bars to a height that allows you to comfortably grip them.": "Điều chỉnh độ cao xà dip để bạn nắm thoải mái.",
    "Adjust the height of the smith machine bar to a comfortable position.": "Điều chỉnh độ cao thanh máy Smith ở mức thoải mái.",
    "Adjust the height of the smith machine bar to be at waist level.": "Điều chỉnh thanh máy Smith ngang hông.",
    "Adjust the height of the smith machine bar to waist level.": "Điều chỉnh thanh máy Smith ngang hông.",
    "Adjust the incline level on the treadmill to your desired intensity.": "Điều chỉnh độ dốc máy chạy bộ theo cường độ mong muốn.",
    "Adjust the leverage machine to the appropriate height for your body.": "Điều chỉnh máy đòn bẩy phù hợp chiều cao cơ thể.",
    "Adjust the leverage machine to your desired resistance level.": "Điều chỉnh mức kháng lực máy đòn bẩy theo ý muốn.",
    "Adjust the machine to fit your body and select the desired weight.": "Điều chỉnh máy vừa cơ thể và chọn mức tạ phù hợp.",
    "Adjust the machine to fit your body size and range of motion.": "Điều chỉnh máy theo kích thước cơ thể và biên độ chuyển động.",
    "Adjust the machine to the appropriate height and secure your body in position.": "Điều chỉnh độ cao máy và cố định tư thế cơ thể.",
    "Adjust the machine to your desired assistance level.": "Điều chỉnh mức hỗ trợ của máy theo ý muốn.",
    "Adjust the machine to your desired weight and height settings.": "Điều chỉnh mức tạ và độ cao máy theo ý muốn.",
    "Adjust the machine to your desired weight and height.": "Điều chỉnh mức tạ và độ cao máy theo ý muốn.",
    "Adjust the resistance level and incline of the elliptical machine to your desired settings.": "Điều chỉnh kháng lực và độ dốc máy elip theo ý muốn.",
    "Adjust the seat and handles of the leverage machine to a comfortable position.": "Điều chỉnh ghế và tay cầm máy đòn bẩy ở tư thế thoải mái.",
    "Adjust the seat height and grip the handles of the leverage machine.": "Điều chỉnh chiều cao ghế và nắm tay cầm máy đòn bẩy.",
    "Adjust the seat height and handlebar position to a comfortable level.": "Điều chỉnh chiều cao ghế và vị trí tay lái ở mức thoải mái.",
    "Adjust the seat height and position on the stationary bike to ensure proper alignment.": "Điều chỉnh ghế xe đạp tĩnh để căn chỉnh đúng tư thế.",
    "Adjust the seat height and position to ensure proper alignment.": "Điều chỉnh chiều cao ghế để căn chỉnh đúng tư thế.",
    "Adjust the seat height and position yourself facing the machine.": "Điều chỉnh ghế và ngồi đối diện máy.",
    "Adjust the seat height and position yourself on the cycle cross trainer.": "Điều chỉnh ghế và ngồi lên máy tập chéo.",
    "Adjust the seat height and position yourself on the leverage machine.": "Điều chỉnh ghế và ngồi lên máy đòn bẩy.",
    "Adjust the seat height of the smith machine so that the bar is at shoulder level.": "Điều chỉnh ghế máy Smith để thanh tạ ngang vai.",
    "Adjust the seat height so that the handles are at shoulder level.": "Điều chỉnh ghế để tay cầm ngang vai.",
    "Adjust the seat of the leverage machine so that your shoulders are aligned with the lever pad.": "Điều chỉnh ghế máy đòn bẩy để vai thẳng với miếng đệm đòn bẩy.",
    "Adjust the seat of the machine so that your shoulders are aligned with the lever pad.": "Điều chỉnh ghế để vai thẳng với miếng đệm đòn bẩy.",
    "Adjust the seat of the smith machine so that the bar is at shoulder height.": "Điều chỉnh ghế máy Smith để thanh tạ ngang vai.",
    "Adjust the seat of the smith machine to a comfortable incline angle.": "Điều chỉnh ghế máy Smith ở góc nghiêng thoải mái.",
    "Adjust the sled machine to a 45-degree angle.": "Điều chỉnh máy kéo xe ở góc 45 độ.",
    "Adjust the sled machine to a comfortable position for your height.": "Điều chỉnh máy kéo xe phù hợp chiều cao.",
    "Adjust the sled machine to a comfortable weight and position yourself on the machine with your toes on the platform and your heels hanging off.": "Điều chỉnh tạ máy kéo xe, đặt mũi chân trên bệ và gót chân treo ra ngoài.",
    "Adjust the sled machine to a comfortable weight.": "Điều chỉnh mức tạ máy kéo xe thoải mái.",
    "Adjust the sled machine to an appropriate weight.": "Điều chỉnh mức tạ máy kéo xe phù hợp.",
    "Adjust the smith machine bar to a height just below your shoulders.": "Điều chỉnh thanh máy Smith ngay dưới vai.",
    "Adjust the smith machine to a decline position.": "Điều chỉnh máy Smith ở tư thế decline.",
    "Adjust the smith machine to an incline position.": "Điều chỉnh máy Smith ở tư thế incline.",
    "Alternate sides with each repetition.": "Luân phiên hai bên mỗi lần lặp.",
    "As you land, quickly switch legs, crossing your left leg in front of your right leg.": "Khi tiếp đất, nhanh chóng đổi chân, chéo chân trái ra trước chân phải.",
    "As you reach the top of the movement, transition your grip so that your palms are facing towards you.": "Ở đỉnh động tác, chuyển cách cầm để lòng bàn tay hướng về phía bạn.",
    "At the top of the curl, rotate your wrist so that your palm faces up.": "Ở đỉnh động tác cuốn tay, xoay cổ tay để lòng bàn tay hướng lên.",
    "At the top of the curl, rotate your wrists so that your palms are facing down.": "Ở đỉnh động tác cuốn tay, xoay cổ tay để lòng bàn tay hướng xuống.",
    "At the top of the movement, rotate your wrists so that your palms are facing away from your body.": "Ở đỉnh động tác, xoay cổ tay để lòng bàn tay hướng ra xa thân.",
    "At the top of the movement, rotate your wrists so that your palms are facing downward.": "Ở đỉnh động tác, xoay cổ tay để lòng bàn tay hướng xuống.",
    "Attach a suspension trainer to a high anchor point and adjust the straps to waist height.": "Gắn dây treo vào điểm neo cao và điều chỉnh dây ngang hông.",
    "Attach a weight to one end of a rope or bar.": "Gắn tạ vào một đầu dây hoặc thanh.",
    "Attach the band securely to a stable anchor point.": "Cố định dây kháng lực vào điểm neo vững.",
    "Attach the band to a stable anchor point at waist height.": "Gắn dây kháng lực vào điểm neo ngang hông.",
    "Attach the band to a sturdy anchor point at ankle height.": "Gắn dây kháng lực vào điểm neo ngang mắt cá chân.",
    "Attach the band to a sturdy anchor point at waist height.": "Gắn dây kháng lực vào điểm neo chắc ngang hông.",
    "Attach the resistance band to a sturdy anchor point and secure it around your ankle.": "Gắn dây kháng lực vào điểm neo và quấn quanh mắt cá chân.",
    "Attach the rope to a high anchor point.": "Gắn dây thừng vào điểm neo cao.",
    "Bring your hand holding the band across your body, towards the opposite shoulder.": "Đưa tay cầm dây kháng lực chéo ngang cơ thể về phía vai đối diện.",
    "Catch the ball as it rebounds off the wall or partner, and immediately repeat the movement.": "Bắt bóng khi bóng nảy từ tường hoặc đối tác và lặp lại ngay động tác.",
    "Continue alternating jumps from side to side, mimicking a skiing motion.": "Tiếp tục nhảy luân phiên hai bên, mô phỏng động tác trượt tuyết.",
    "Continue alternating legs and jumping as quickly as possible.": "Tiếp tục luân phiên chân và nhảy nhanh nhất có thể.",
    "Continue alternating legs in a marching motion while maintaining the bridge position.": "Tiếp tục đi bộ tại chỗ luân phiên chân trong khi giữ tư thế bridge.",
    "Continue alternating sides with each repetition.": "Tiếp tục luân phiên hai bên mỗi lần lặp.",
    "Continue alternating sides with each squat repetition.": "Tiếp tục luân phiên hai bên mỗi lần squat.",
    "Continue alternating the pressing motion, creating a seesaw-like movement.": "Tiếp tục luân phiên động tác đẩy, tạo chuyển động như bập bênh.",
    "Continue climbing until you reach the desired height or the top of the rope.": "Tiếp tục leo đến độ cao mong muốn hoặc đến đỉnh dây.",
    "Continue for the desired distance or time.": "Tiếp tục trong khoảng cách hoặc thời gian mong muốn.",
    "Continue for the desired duration of your cardio workout.": "Tiếp tục trong thời gian cardio mong muốn.",
    "Continue pedaling for the desired duration of your cardio workout.": "Tiếp tục đạp xe trong thời gian cardio mong muốn.",
    "Continue pedaling for the desired duration of your workout.": "Tiếp tục đạp trong thời gian tập mong muốn.",
    "Continue running with short strides for the desired duration or distance.": "Tiếp tục chạy bước ngắn trong thời gian hoặc quãng đường mong muốn.",
    "Continue sprinting for a specific distance or time period.": "Tiếp tục chạy nước rút trong khoảng cách hoặc thời gian nhất định.",
    "Continue walking for the desired distance or time.": "Tiếp tục đi bộ trong quãng đường hoặc thời gian mong muốn.",
    "Continue walking for the desired duration or distance.": "Tiếp tục đi bộ trong thời gian hoặc quãng đường mong muốn.",
    "Continue walking on the incline treadmill for the desired duration of your cardio workout.": "Tiếp tục đi trên máy chạy dốc trong thời gian cardio mong muốn.",
    "Cool down by gradually reducing your pace and resistance level.": "Hồi phục bằng cách giảm dần tốc độ và mức kháng lực.",
    "Feel the stretch in your hamstring and calf muscles.": "Cảm nhận sự căng ở gân kheo và bắp chân.",
    "Feel the stretch in your lat muscles on the side of your body.": "Cảm nhận sự căng ở cơ lat hai bên thân.",
    "Find a suspension trainer and adjust it to an appropriate height.": "Tìm dây treo tập và điều chỉnh độ cao phù hợp.",
    "Find an open space or a track to perform the exercise.": "Tìm không gian rộng hoặc đường chạy để tập.",
    "Find an open space or a treadmill to perform the exercise.": "Tìm không gian rộng hoặc máy chạy bộ để tập.",
    "Gradually decrease the incline and speed of the treadmill to cool down before stopping.": "Giảm dần độ dốc và tốc độ máy chạy bộ trước khi dừng hẳn.",
    "Gradually decrease the resistance and slow down before coming to a complete stop.": "Giảm dần kháng lực và chậm lại trước khi dừng hoàn toàn.",
    "Gradually increase the intensity or speed as you become more comfortable with the exercise.": "Tăng dần cường độ hoặc tốc độ khi đã quen động tác.",
    "Grasp a bar or handles with an overhand grip, palms facing down.": "Nắm xà hoặc tay cầm kiểu trợ giúp, lòng bàn tay hướng xuống.",
    "Grasp the band with a close grip, palms facing towards you.": "Nắm dây kháng lực tay hẹp, lòng bàn tay hướng về phía bạn.",
    "Repeat with the other leg.": "Lặp lại với chân còn lại.",
    "Switch legs and repeat the stretch on the other side.": "Đổi chân và lặp lại động tác kéo giãn bên kia.",
    "Switch sides and repeat the exercise with your left arm.": "Đổi bên và lặp lại động tác với tay trái.",
    "Switch sides and repeat the exercise with your right arm.": "Đổi bên và lặp lại động tác với tay phải.",
}

NAME_OVERRIDES = {
    "band v-up": "V-up với dây kháng lực",
    "barbell hack squat": "Hack squat tạ đòn",
    "barbell standing twist": "Xoay người đứng tạ đòn",
    "barbell bent arm pullover": "Pullover gập tay tạ đòn",
    "barbell decline bent arm pullover": "Pullover gập tay decline tạ đòn",
    "barbell decline pullover": "Pullover decline tạ đòn",
    "barbell decline wide-grip pullover": "Pullover decline tay rộng tạ đòn",
    "barbell front raise and pullover": "Nâng tay trước và pullover tạ đòn",
    "barbell pullover": "Pullover tạ đòn",
    "barbell pullover to press": "Pullover kết hợp ép tạ đòn",
    "cable hammer curl (with rope)": "Curl búa máy cáp (có dây thừng)",
    "cable lat pulldown full range of motion": "Lat pulldown máy cáp biên độ đầy đủ",
    "cable overhead curl on exercise ball": "Curl qua đầu máy cáp trên bóng tập",
    "cable pulldown bicep curl": "Pulldown kết hợp curl nhị đầu máy cáp",
    "cable rear delt row (stirrups)": "Row vai sau máy cáp (tay nắm stirrup)",
    "cable rear delt row (with rope)": "Row vai sau máy cáp (có dây thừng)",
    "cable rope crossover seated row": "Seated row chéo với dây thừng máy cáp",
    "cable rope elevated seated row": "Seated row nâng cao với dây thừng máy cáp",
    "cable rope extension incline bench row": "Row ghế nghiêng kèm duỗi dây thừng máy cáp",
    "cable rope hammer preacher curl": "Preacher curl búa với dây thừng máy cáp",
    "cable rope lying on floor tricep extension": "Duỗi tam đầu nằm sàn với dây thừng máy cáp",
    "cable rope one arm hammer preacher curl": "Preacher curl búa một tay với dây thừng máy cáp",
    "cable two arm curl on incline bench": "Curl hai tay máy cáp trên ghế nghiêng",
    "dumbbell around pullover": "Pullover vòng tạ đơn",
    "dumbbell lying pullover on exercise ball": "Pullover nằm tạ đơn trên bóng tập",
    "dumbbell one arm pullover on exercise ball": "Pullover một tay tạ đơn trên bóng tập",
    "dumbbell pullover": "Pullover tạ đơn",
    "dumbbell pullover hip extension on exercise ball": "Pullover kèm duỗi hông tạ đơn trên bóng tập",
    "dumbbell pullover on exercise ball": "Pullover tạ đơn trên bóng tập",
    "dumbbell straight arm pullover": "Pullover tay thẳng tạ đơn",
    "ez bar lying bent arms pullover": "Pullover gập tay nằm thanh EZ",
    "burpee": "Động tác burpee",
    "cable lying extension pullover (with rope attachment)": "Pullover nằm duỗi trên máy cáp (có dây thừng)",
    "hanging pike": "Pike treo người",
    "jack burpee": "Burpee kiểu jack",
    "lever pullover": "Pullover máy đòn bẩy",
    "side-to-side chin": "Hít xà hai bên",
    "side-to-side toe touch (male)": "Chạm ngón chân hai bên (nam)",
    "smith deadlift": "Deadlift máy Smith",
    "superman push-up": "Chống đẩy superman",
    "suspended abdominal fallout": "Fallout cơ bụng trên dây treo",
    "suspended push-up": "Chống đẩy trên dây treo",
    "suspended reverse crunch": "Gập bụng ngược trên dây treo",
    "suspended row": "Kéo xà trên dây treo",
    "suspended split squat": "Split squat trên dây treo",
    "swimmer kicks v. 2 (male)": "Đạp chân kiểu bơi v.2 (nam)",
    "swing 360": "Xoay 360 độ",
    "three bench dip": "Nhún xà ba ghế",
    "tire flip": "Lật lốp xe",
    "trap bar deadlift": "Deadlift tạ trap bar",
    "triceps dip": "Nhún cơ tam đầu",
    "triceps dip (bench leg)": "Nhún tam đầu (chân trên ghế)",
    "triceps dip (between benches)": "Nhún tam đầu (giữa hai ghế)",
    "triceps dips floor": "Nhún tam đầu trên sàn",
    "triceps press": "Ép tam đầu",
    "triceps stretch": "Kéo giãn tam đầu",
    "tuck crunch": "Gập bụng tuck",
    "twin handle parallel grip lat pulldown": "Kéo xà song song hai tay",
    "twist hip lift": "Nâng hông xoay",
    "twisted leg raise": "Nâng chân xoay",
    "twisted leg raise (female)": "Nâng chân xoay (nữ)",
    "two toe touch (male)": "Chạm ngón chân hai tay (nam)",
    "upper back stretch": "Kéo giãn lưng trên",
    "upward facing dog": "Tư thế chó ngửa",
    "v-sit on floor": "Ngồi chữ V trên sàn",
    "vertical leg raise (on parallel bars)": "Nâng chân thẳng (trên xà song song)",
    "walk elliptical cross trainer": "Đi bộ trên máy elip",
    "walking high knees lunge": "Chùng chân gối cao đi bộ",
    "walking lunge": "Chùng chân đi bộ",
    "walking on incline treadmill": "Đi trên máy chạy dốc",
    "walking on stepmill": "Đi trên máy leo bậc",
    "weighted bench dip": "Nhún xà ghế có tạ",
    "weighted close grip chin-up on dip cage": "Hít xà tay hẹp có tạ trên khung dip",
    "weighted cossack squats (male)": "Cossack squat có tạ (nam)",
    "weighted crunch": "Gập bụng có tạ",
    "weighted decline sit-up": "Ngồi dậy decline có tạ",
    "weighted donkey calf raise": "Nâng bắp chân donkey có tạ",
    "weighted drop push up": "Chống đẩy drop có tạ",
    "weighted front plank": "Plank có tạ",
    "weighted front raise": "Nâng tay trước có tạ",
    "weighted hanging leg-hip raise": "Nâng chân-hông treo người có tạ",
    "weighted hyperextension (on stability ball)": "Hyperextension có tạ (trên bóng tập)",
    "weighted kneeling step with swing": "Bước quỳ có tạ kèm vung tay",
    "weighted lunge with swing": "Chùng chân có tạ kèm vung tay",
    "weighted muscle up": "Muscle-up có tạ",
    "weighted muscle up (on bar)": "Muscle-up có tạ (trên xà)",
    "weighted one hand pull up": "Kéo xà một tay có tạ",
    "weighted overhead crunch (on stability ball)": "Gập bụng trên đầu có tạ (bóng tập)",
    "weighted pull-up": "Kéo xà có tạ",
    "weighted round arm": "Vung tay tròn có tạ",
    "weighted russian twist": "Xoay Nga có tạ",
    "weighted russian twist (legs up)": "Xoay Nga có tạ (nâng chân)",
    "weighted russian twist v. 2": "Xoay Nga có tạ v.2",
    "weighted seated bicep curl (on stability ball)": "Cuốn tay nhị đầu ngồi có tạ (bóng tập)",
    "weighted seated twist (on stability ball)": "Xoay người ngồi có tạ (bóng tập)",
    "weighted side bend (on stability ball)": "Nghiêng người có tạ (bóng tập)",
    "weighted sissy squat": "Sissy squat có tạ",
    "weighted squat": "Squat có tạ",
    "weighted standing curl": "Cuốn tay đứng có tạ",
    "weighted standing hand squeeze": "Bóp tay đứng có tạ",
    "weighted straight bar dip": "Nhún xà thẳng có tạ",
    "weighted stretch lunge": "Chùng chân kéo giãn có tạ",
    "weighted svend press": "Svend press có tạ",
    "weighted three bench dips": "Nhún ba ghế có tạ",
    "weighted tricep dips": "Nhún tam đầu có tạ",
    "weighted triceps dip on high parallel bars": "Nhún tam đầu trên xà cao có tạ",
    "wheel rollerout": "Rollout con lăn bánh xe",
    "wheel run": "Chạy con lăn bánh xe",
    "wide grip pull-up": "Kéo xà tay rộng",
    "wide grip rear pull-up": "Kéo xà tay rộng phía sau",
    "wide hand push up": "Chống đẩy tay rộng",
    "wide-grip chest dip on high parallel bars": "Nhún ngực tay rộng trên xà cao",
    "wind sprints": "Chạy nước rút ngắn",
    "world greatest stretch": "Động tác kéo giãn toàn thân",
    "wrist circles": "Xoay cổ tay",
    "wrist rollerer": "Cuốn cổ tay",
}


def has_vi(text: str) -> bool:
    return bool(VI.search(text or ""))


def offline_replace(text: str, mapping: dict) -> str:
    result = text
    for en in sorted(mapping, key=len, reverse=True):
        result = re.sub(re.escape(en), mapping[en], result, flags=re.IGNORECASE)
    return result


def main():
    cache = json.loads(CACHE_PATH.read_text(encoding="utf-8"))
    base_dict = json.loads(DICT_PATH.read_text(encoding="utf-8"))
    extra_batch = json.loads(EXTRA_BATCH.read_text(encoding="utf-8")) if EXTRA_BATCH.exists() else {}
    all_extra = {**EXTRA_STEPS, **extra_batch}
    exercises = json.loads(DATASET.read_text(encoding="utf-8"))

    all_steps = {s for e in exercises for s in e["instruction_steps"]["en"]}
    all_names = {e["name"] for e in exercises}

    # Names
    name_count = 0
    for name in all_names:
        if has_vi(cache["names"].get(name, "")) and cache["names"][name] != name:
            continue
        vi = NAME_OVERRIDES.get(name) or offline_replace(name, base_dict)
        if has_vi(vi) and vi != name:
            cache["names"][name] = vi
            name_count += 1

    # Steps - exact overrides first
    step_count = 0
    for step in all_steps:
        if has_vi(cache["steps"].get(step, "")) and cache["steps"][step] != step:
            continue
        if step in all_extra:
            cache["steps"][step] = all_extra[step]
            step_count += 1
            continue
        vi = offline_replace(step, {**base_dict, **all_extra})
        if has_vi(vi) and vi != step:
            cache["steps"][step] = vi
            step_count += 1

    CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8")

    # Report remaining
    pending_names = [n for n in all_names if not has_vi(cache["names"].get(n, "")) or cache["names"].get(n) == n]
    pending_steps = [s for s in all_steps if not has_vi(cache["steps"].get(s, "")) or cache["steps"].get(s) == s]
    print(f"Added {name_count} names, {step_count} steps")
    print(f"Remaining: {len(pending_names)} names, {len(pending_steps)} steps")
    if pending_steps[:5]:
        print("Sample remaining steps:")
        for s in pending_steps[:5]:
            print(" -", s[:80])


if __name__ == "__main__":
    main()
