#!/usr/bin/env python3
"""سُهيل — patch 1: three new characters (مروة / حمادة / عم سيد) + extra dialogue lines.
Run from the project root: python3 patch1.py   (rewrites index.html from index.before.html)"""
import base64, re, shutil, os

SRC='index.before.html'; DST='index.html'
s=open(SRC,encoding='utf-8').read()

def b64(fn): return 'data:image/png;base64,'+base64.b64encode(open(fn,'rb').read()).decode()

o,pq,q=b64('art/_folk_o_q.png'),b64('art/_folk_p_q.png'),b64('art/_folk_q_q.png')
s=s.replace('const ART={','const _folk_o="%s";\nconst _folk_p="%s";\nconst _folk_q="%s";\nconst ART={'%(o,pq,q),1)
def ent(k,v): return '"%s":{"front":{"idle":%s,"walk":%s},"back":{"idle":%s,"walk":%s},"side":{"idle":%s,"walk":%s}}'%(k,v,v,v,v,v,v)
anchor=ent('npcN','_folk_n'); assert anchor in s, 'npcN anchor'
s=s.replace(anchor, anchor+','+','.join([ent('npcO','_folk_o'),ent('npcP','_folk_p'),ent('npcQ','_folk_q')]),1)
s=s.replace("'npcK','npcL','npcM','npcN'];","'npcK','npcL','npcM','npcN','npcO','npcP','npcQ'];",1)

old="  {x:-15.9,z:-61.6,f:0,art:'npcN',dlg:13}\n];"
assert old in s, 'standers anchor'
s=s.replace(old,
 "  {x:-15.9,z:-61.6,f:0,art:'npcN',dlg:13},\n"
 "  {x:40.0,z:-91.4,f:Math.PI,art:'npcO',dlg:14},   /* مروة — شارع الأكل */\n"
 "  {x:44.0,z:-24.6,f:Math.PI,art:'npcP',dlg:15,s:0.92}, /* حمادة — السوق */\n"
 "  {x:-28.0,z:40.4,f:0,art:'npcQ',dlg:16}          /* عم سيد — شارع الحارة */\n];",1)

extra={
 "زياد":["'أنا قاعد هنا كل ليلة. المطعم بيقفل، وأنا بفضل قاعد.'",
         "'اللي بيشتغل في المطعم ده مبيتكلمش. بيحط الأكل ويمشي.'"],
 "عم فتحي":["'الراديو ده كان بيجيب أخبار. دلوقتي بيجيب أغاني من سنة مش فاكرها.'"],
 "دينا":["'في حد بيقف على الناصية كل ليلة الساعة اتنين. بيبص على المحل وبيمشي.'"],
 "أم شوقي":["'الغسيل ده بتاع ناس مش ساكنة هنا. أنا بنشره وأنا عارفة كده.'"],
 "يوسف":["'لو رميت الكورة على الحيطة، بترجع لوحدها. أنا وقفت أرميها من زمان.'"],
 "الحاجة زينب":["'أنا بحط الطماطم كل يوم في نفس المكان. الصبح بلاقيها مرتّبة تاني.'"],
}
for who,lines in extra.items():
    m=re.search(r"\{who:'%s',lines:\[\n(.*?)\n  \]\}"%re.escape(who), s, re.S)
    assert m, 'dialogue block '+who
    block=m.group(0); body=m.group(1)
    s=s.replace(block, block.replace(body, body+',\n    '+',\n    '.join(lines)),1)

i=s.index("{who:'أم شوقي'"); j=s.index("  ]}\n];", i)
new=("\n  ]},\n  {who:'مروة',lines:[\n"
"    'أنا خارجة من الشيفت دلوقتي. المستشفى في آخر الشارع ده، ومحدش بيسألني فين بالظبط.',\n"
"    'بنستقبل حالات كل ليلة. نفس الحالة، بنفس الاسم، وكل مرة بتدخل من الباب الأولاني.',\n"
"    'أنا بعدّ السلّم كل يوم. امبارح كان خمسة وتلاتين درجة. النهاردة ستة وتلاتين.'\n  ]},\n"
"  {who:'حمادة',lines:[\n"
"    'شاي بالنعناع لصاحب المحل ده؟ المحل مقفول من ساعة، بس الطلب ثابت.',\n"
"    'أنا بلف على كل الدكاكين. آخر دكانة في السوق بدفع فيها من جيبي، ومش عارف ليه.',\n"
"    'الصينية بترجع فاضية كل مرة. حتى الكوبايات اللي مش حد بياخدها.'\n  ]},\n"
"  {who:'عم سيد',lines:[\n"
"    'البرتقان ده بيفضل طازة من أسبوع. مش عارف ليه، ومش بسأل.',\n"
"    'أنا بجيبه من نفس العربية كل ليلة. والعربية بتوصل وتمشي وأنا مش شايفها بتوصل.',\n"
"    'خد واحدة. لو طلعت حلوة، يبقى الشارع ده لسه فيه حاجة صح.'\n  ]}\n];")
s=s[:j]+new+s[j+len("  ]}\n];"):]

open(DST,'w',encoding='utf-8').write(s)
print('patch1 ok:', os.path.getsize(SRC), '->', os.path.getsize(DST), 'bytes')
