import sys,base64,subprocess;sys.path.insert(0,'/home/claude/tools')
from shot import run
K=sys.argv[1];D={'l':11.9,'o':10.4,'k':9.8}
def j(p,u):
    p.goto(u+'film.html');p.wait_for_timeout(1500)
    if len(sys.argv)>2:
        from PIL import Image;import io
        T=[float(a) for a in sys.argv[2].split(',')];M=Image.new('RGB',(len(T)*216,384))
        for i,t in enumerate(T):M.paste(Image.open(io.BytesIO(base64.b64decode(p.evaluate(f"rendu('{K}',{t})")))).resize((214,380)),(i*216,0))
        M.save(f'/tmp/a{K}.png');return
    f=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','25','-i','-','-i',f'v_{K}.m4a','-c:v','libx264','-preset','medium','-crf','24','-maxrate','4000k','-bufsize','8000k','-pix_fmt','yuv420p','-c:a','copy','-shortest','-movflags','+faststart',f'{K}w.mp4'],stdin=subprocess.PIPE)
    for n in range(round(D[K]*25)):f.stdin.write(base64.b64decode(p.evaluate(f"rendu('{K}',{n/25})")))
    f.stdin.close();f.wait()
run(j,1100,1000,'/home/claude/v2')
