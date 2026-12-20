#!/usr/bin/env python3
"""بناء 9: شريط الإرشاد ياخد عرض الشاشة بمارجن بدل ما يعتمد على max-content،
فمش بيتقص على ٣٦٠ بكسل، ونزل تحت زرار الصوت."""
P='index.html'
s=open(P,encoding='utf-8').read()
old=("#hint{position:absolute;top:calc(78px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);\n"
"  font-size:11px;color:#a9bccb;background:rgba(8,14,20,.55);border:1px solid rgba(120,160,190,.18);\n"
"  padding:6px 12px;border-radius:13px;white-space:normal;width:max-content;max-width:calc(100vw - 48px);\n"
"  text-align:center;line-height:1.6;backdrop-filter:blur(4px)}")
new=("#hint{position:absolute;top:calc(112px + env(safe-area-inset-top));left:14px;right:14px;transform:none;\n"
"  font-size:11px;color:#a9bccb;background:rgba(8,14,20,.55);border:1px solid rgba(120,160,190,.18);\n"
"  padding:6px 12px;border-radius:13px;white-space:normal;box-sizing:border-box;\n"
"  text-align:center;line-height:1.6;backdrop-filter:blur(4px)}")
assert s.count(old)==1, s.count(old)
s=s.replace(old,new,1)
open(P,'w',encoding='utf-8').write(s)
print('ok hint-band')
