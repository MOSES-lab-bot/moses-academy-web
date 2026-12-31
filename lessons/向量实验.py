"""MO-01 · 仅用 Python 标准库。无网络请求。只在此文件旁新建个人实验记录。"""
from math import hypot, isclose
from pathlib import Path
from datetime import datetime

def dot(q, x):
    return q[0]*x[0] + q[1]*x[1]

def cosine(q, x):
    length = hypot(*q)*hypot(*x)
    if length == 0:
        return None
    return dot(q, x)/length

def ask(question, choices):
    while True:
        answer = input(question + "  ").strip().upper()
        if answer in choices:
            return answer
        print("可选", " / ".join(choices))

def run():
    print("小mo · 向量检索实验    |    先做判断，再看结果。只输入练习内容。")
    print("两维依次代表数学与英语。查询 q=(1,1)，讲义 A=(2,2)，B=(6,0)。")
    print("目标是找到两科比例最接近的讲义。点积为对应相乘再求和，余弦为点积除以两个长度之积。")
    pred = ask("只算点积，谁得分高？ A / B / T 平局",("A","B","T"))
    choice = ask("只看方向，谁更符合目标？ A / B / T 平局",("A","B","T"))
    reason = input("先用一句话写下原因，然后回车。 ").strip()
    print("\n逐项复算")
    for name, v in [("A",(2,2)),("B",(6,0)),("B 乘 10",(60,0)),("空记录",(0,0))]:
        c = cosine((1,1),v)
        print(name, v, "点积", dot((1,1),v), "余弦", "无定义，应跳过" if c is None else f"{c:.3f}")
    print("A 的点积 4，B 的点积 6。两者比较时 B 的长度优势影响结果。")
    print("A 与查询同向，余弦 1。B 只偏向数学，余弦约 0.707。")
    print("反例：如果目标改为按两类资料的总量打分，B 得 6，改用余弦就丢掉了总量信息。")
    transfer = ask("换题。q=(1,2)，C=(2,4)，D=(0,6)。点积第一和余弦第一依次是谁？输入 CD 或 DC",("CD","DC"))
    print("C 的点积为 10，余弦为 1。D 的点积为 12，余弦约 0.894。正确顺序 DC。")
    english = input("用英文向同事解释你何时选余弦。可留空待补。 ").strip()
    own = input("写下一个你会保留长度信息的场景。可留空待补。 ").strip()
    score = sum((pred=="B",choice=="A",transfer=="DC"))
    if pred!="B":
        todo="先算 (2,1) 和 (3,4) 的点积，并把每一步写出来。"
    elif choice!="A" or transfer!="DC":
        todo="把 (2,4) 乘十。先预测点积和余弦分别怎样变化，再复算。"
    elif not english or not own:
        todo="用一句英文说明检索目标，并用一个例子解释方向相同为何未必同样有用。"
    else:
        todo="选三条自己的课程标题，先写期待排名，再给出两维数值，记录哪种算法排错及可能原因。"
    now = datetime.now()
    report = f"""MO-01 个人练习记录  {now:%Y-%m-%d %H:%M}
点积预测 {pred}  方向判断 {choice}  换题 {transfer}
原先的理由  {reason or '待补'}
英文表达  {english or '待补'}
反例  {own or '待补'}
客观题命中 {score}/3。文字尚未评阅，结果只反映本次答题。
下一次建议  {todo}
复盘时补记是否独立作答、是否使用提示，以及要修正的一句话。
"""
    print("\n"+report)
    if ask("在本文件旁新建 TXT 记录吗？ Y 保存 / N 退出",("Y","N"))=="Y":
        filename = Path(__file__).resolve().with_name(now.strftime("学习记录_%Y%m%d_%H%M%S_%f.txt"))
        try:
            with filename.open("x",encoding="utf-8-sig") as f:
                f.write(report)
            print("已保存",filename)
        except OSError:
            print("保存失败，请复制上面的记录。")
    input("按回车结束。")

if __name__=="__main__":
    run()
