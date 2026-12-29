import sys,asyncio,time,os,mimetypes
from playwright.async_api import async_playwright
N={}
import os; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def page(b,url='http://localhost:3000/',mobile=True,w=412,h=892,touch=True):
    c=await b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=mobile,device_scale_factor=1)
    p=await c.new_page()
    async def r(route):
        u=route.request.url
        if 'npm/three@' in u:
            f=ROOT+'/node_modules/three/'+u.split('npm/three@0.186.0/')[1]; await route.fulfill(path=f,content_type='text/javascript')
        else: await route.abort()
    await p.route(lambda u:'localhost' not in u and not u.startswith('data:') and not u.startswith('blob:'),r)
    p.on('console',lambda m: print('  [%s]'%m.type,m.text[:900]) if m.type in('error','warning') and 'ERR_FAILED' not in m.text and 'GPU stall' not in m.text and N.setdefault(m.text[-70:],0)<2 and not N.update({m.text[-70:]:N[m.text[-70:]]+1}) else None)
    p.on('pageerror',lambda e: print('  [PAGEERROR]',str(e)[:900]))
    await p.goto(url); return p
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
