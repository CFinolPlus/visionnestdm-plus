#!/usr/bin/env python3
"""VisionNestDM+ local launcher. No root, global services or shell sourcing."""
from pathlib import Path
import contextlib,fcntl,json,os,secrets,shutil,signal,socket,subprocess as sp,sys,time,urllib.request
from urllib.parse import urlsplit,unquote,parse_qs
ROOT=Path(__file__).resolve().parent
os.chdir(ROOT)
os.umask(0o077)
LOCAL=ROOT/'.local'
LOCAL.mkdir(mode=0o700,exist_ok=True)
FILE=LOCAL/'settings.json'
def fail(msg):raise SystemExit(msg)
def run(args,env=None,**kw):return sp.run(args,env=env,check=True,**kw)
def need(names):
    missing=[n for n in names if not shutil.which(n)]
    if missing:fail("Faltan en PATH: "+", ".join(missing)+". Consulta docs/guia.md.")
def free(p=0):
    with socket.socket() as s:
        # Match the servers' bind semantics after a clean shutdown (TIME_WAIT).
        s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1)
        try:s.bind(('127.0.0.1',p))
        except OSError:
            if p:return free()
            raise
        return s.getsockname()[1]
def init(mode):
    if FILE.exists():fail("La configuración ya existe. No se ha sobrescrito.")
    web=free(3190)
    # Avoid OS ephemeral client ports: connecting out between install and run
    # should not claim a database port we just selected.
    def service_port(exclude):
        for _ in range(200):
            candidate=20000+secrets.randbelow(8000)
            if candidate not in exclude and free(candidate)==candidate:return candidate
        fail("No se encontró un puerto local libre para la demo.")
    pg=service_port({web});rd=service_port({web,pg})
    pw=secrets.token_hex(24);rp=secrets.token_hex(24)
    data=dict(VN_MODE=mode,VN_PORT=str(web),NEXTAUTH_URL=f'http://127.0.0.1:{web}',ALLOWED_EMAILS='demo@example.invalid',
        EMAIL_FROM='VisionNestDM+ <demo@example.invalid>',EMAIL_SERVER='smtp://127.0.0.1:9',
        NEXTAUTH_SECRET=secrets.token_hex(32),ENCRYPTION_KEY=secrets.token_hex(32),CRON_SECRET=secrets.token_hex(32),WEBHOOK_VERIFY_TOKEN=secrets.token_hex(32),
        DATABASE_URL=f'postgresql://visionnest:{pw}@127.0.0.1:{pg}/visionnest',REDIS_URL=f'redis://:{rp}@127.0.0.1:{rd}/0')
    if mode=='live':
        data.update(NEXTAUTH_URL='',ALLOWED_EMAILS='',EMAIL_SERVER='',EMAIL_FROM='',DATABASE_URL='',REDIS_URL='',META_APP_ID='',META_LOGIN_CONFIG_ID='',FACEBOOK_APP_SECRET='',INSTAGRAM_APP_ID='',INSTAGRAM_APP_SECRET='')
    with FILE.open('x') as f:json.dump(data,f,indent=2)
    print('Creado .local/settings.json (privado). Modo:',mode)
def config():
    if not FILE.is_file():fail("Ejecuta init-demo o init-live primero.")
    if FILE.stat().st_mode&0o077:fail("Protege settings.json con chmod 600.")
    d=json.loads(FILE.read_text())
    if not all(isinstance(k,str) and isinstance(v,str) for k,v in d.items()):fail('Configuración inválida.')
    if d.get('VN_MODE') not in ('live','demo'):fail('Modo desconocido.')
    for k in ('DATABASE_URL','REDIS_URL','EMAIL_FROM','EMAIL_SERVER','ALLOWED_EMAILS','WEBHOOK_VERIFY_TOKEN','NEXTAUTH_SECRET','CRON_SECRET','ENCRYPTION_KEY'):
        if not d.get(k):fail('Falta '+k+' en settings.json')
    if d['VN_MODE']=='live':
        if not d['NEXTAUTH_URL'].startswith('https://') or d['ALLOWED_EMAILS']=='demo@example.invalid':fail('Configura dominio HTTPS y administrador propio.')
        if not (d.get('META_APP_ID') and d.get('META_LOGIN_CONFIG_ID') and d.get('FACEBOOK_APP_SECRET') or d.get('INSTAGRAM_APP_ID') and d.get('INSTAGRAM_APP_SECRET')):fail('Falta configuración propia para Meta.')
    else:
        if any(urlsplit(d[k]).hostname!='127.0.0.1' for k in ['DATABASE_URL','REDIS_URL','NEXTAUTH_URL']) or d['ALLOWED_EMAILS']!='demo@example.invalid':fail('La demo solo acepta su configuración de loopback.')
    return dict(os.environ,**{}) | d | {'AUTH_URL':d['NEXTAUTH_URL'],'AUTH_TRUST_HOST':'true','NEXT_TELEMETRY_DISABLED':'1','CRON_BASE_URL':'http://127.0.0.1:'+d['VN_PORT']}
@contextlib.contextmanager
def lock():
    with (LOCAL/'run.lock').open('a') as f:
        try:fcntl.flock(f,fcntl.LOCK_EX|fcntl.LOCK_NB)
        except BlockingIOError:fail('Esta instalación ya está en uso.')
        yield
def stop(p):
    if p.poll() is None:
        p.terminate()
        try:p.wait(12)
        except sp.TimeoutExpired:p.kill();p.wait()
@contextlib.contextmanager
def services(e):
    if e['VN_MODE']=='live':yield;return
    need(['initdb','pg_ctl','psql','redis-server','redis-cli'])
    pg=urlsplit(e['DATABASE_URL']);rd=urlsplit(e['REDIS_URL']);dbdir=LOCAL/'postgres'
    # Use a short Unix socket path (macOS limits it to 104 bytes).
    import tempfile
    with tempfile.TemporaryDirectory(prefix='vn-sock-') as sock:
        if not (dbdir/'PG_VERSION').is_file():
            pw=LOCAL/'bootstrap-password'
            with pw.open('x') as f:f.write(pg.password+'\n')
            try:run(['initdb','-D',str(dbdir),'-U','visionnest','-E','UTF8','--locale=C','--auth=scram-sha-256','--pwfile='+str(pw)],stdout=sp.DEVNULL)
            finally:pw.unlink(missing_ok=True)
        if free(pg.port)!=pg.port or free(rd.port)!=rd.port:fail('Puerto ocupado. No se ha tocado ningún servicio existente.')
        run(['pg_ctl','-D',str(dbdir),'-l',str(LOCAL/'postgres.log'),'-o',f'-h 127.0.0.1 -p {pg.port} -k {sock}','-w','start'],stdout=sp.DEVNULL)
        try:
            flags=['psql','-X','-v','ON_ERROR_STOP=1','-U','visionnest','-h','127.0.0.1','-p',str(pg.port),'-d','postgres','-Atqc']
            pe=dict(e,PGPASSWORD=pg.password)
            if run(flags+["SELECT 1 FROM pg_database WHERE datname='visionnest'"],env=pe,capture_output=True).stdout.strip()!=b'1':run(flags+['CREATE DATABASE visionnest'],env=pe)
            rc=LOCAL/'redis.conf';rc.write_text(f'bind 127.0.0.1\nprotected-mode yes\nport {rd.port}\nrequirepass {rd.password}\nappendonly yes\ndir "{str(LOCAL).replace(chr(34),chr(92)+chr(34))}"\n')
            with (LOCAL/'redis.log').open('ab') as out:
                redis=sp.Popen(['redis-server',str(rc)],stdout=out,stderr=out)
                try:
                    for _ in range(80):
                        if redis.poll() is not None:fail('Redis no arrancó; revisa .local/redis.log')
                        if sp.run(['redis-cli','-h','127.0.0.1','-p',str(rd.port),'ping'],env=dict(e,REDISCLI_AUTH=rd.password),capture_output=True).stdout.strip()==b'PONG':break
                        time.sleep(.1)
                    else:fail('Redis no está disponible.')
                    yield
                finally:stop(redis)
        finally:run(['pg_ctl','-D',str(dbdir),'-m','fast','-w','stop'],stdout=sp.DEVNULL)
def install(e):
    need(['node','npm'])
    version=tuple(int(v) for v in sp.check_output(['node','-p','process.versions.node']).decode().strip().split('.')[:2])
    if version<(22,13):fail('Se requiere Node 22.13 o posterior (rama probada: 22).')
    run(['npm','ci','--legacy-peer-deps','--no-fund','--no-audit'],env=e)
    run(['npm','run','db:generate'],env=e)
    run(['node','node_modules/prisma/build/index.js','migrate','deploy'],env=e)
    run(['npm','run','build'],env=e)
    if e['VN_MODE']=='demo':run(['node','node_modules/tsx/dist/cli.mjs','scripts/seed-demo.ts'],env=e)
def serve(e):
    if free(int(e['VN_PORT']))!=int(e['VN_PORT']):fail('Puerto web ocupado; no se interrumpió el otro proceso.')
    children=[];logs=[]
    cmd=[['node','node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',e['VN_PORT']],['node','node_modules/tsx/dist/cli.mjs','worker/dm-worker.ts']]
    if e['VN_MODE']=='live':cmd.append(['sh','scripts/cron.sh'])
    try:
        for name,args in zip(('web','worker','cron'),cmd):
            f=(LOCAL/(name+'.log')).open('ab');logs.append(f);children.append(sp.Popen(args,env=e,stdout=f,stderr=f))
        print('Abre '+e['NEXTAUTH_URL']+'/login  |  Ctrl+C para detener sin borrar datos.',flush=True)
        while all(p.poll() is None for p in children):time.sleep(.4)
        fail('Un servicio terminó. Revisa .local/web.log y .local/worker.log.')
    finally:
        for p in reversed(children):stop(p)
        for f in logs:f.close()
def main():
    if os.geteuid()==0:fail('Usa un usuario sin privilegios, no root.')
    args=sys.argv[1:]
    if len(args)!=1:fail('Uso: python3 manage.py init-demo|init-live|install|run|doctor|smoke|test|backup|restore-demo')
    action=args[0]
    if action in ('init-demo','init-live'):return init(action[5:])
    e=config()
    if action=='doctor':
        url='http://127.0.0.1:'+e['VN_PORT']+'/api/health'
        try:
            with urllib.request.urlopen(url,timeout=6) as resp:assert json.load(resp)['status']=='ok'
        except Exception:fail('NO LISTO: revisa web, trabajador, PostgreSQL y Redis.')
        print('OK: web, PostgreSQL, Redis y trabajador. No certifica permisos de Meta.');return
    if action=='smoke':
        if e['VN_MODE']!='demo':fail('La prueba solo admite demo.')
        run(['node','node_modules/tsx/dist/cli.mjs','scripts/smoke.ts'],env=e);return
    if action not in ('install','run','backup','restore-demo','test'):fail('Acción desconocida.')
    if action in ('restore-demo','test') and e['VN_MODE']!='demo':fail('Solo se admite una demo local.')
    with lock(),services(e):
        if action=='install':install(e)
        elif action=='run':serve(e)
        elif action=='test':
            u=urlsplit(e['DATABASE_URL']);name='qa_'+secrets.token_hex(6)
            pe=dict(e,PGHOST=u.hostname,PGPORT=str(u.port),PGUSER=u.username,PGPASSWORD=u.password)
            run(['createdb',name],env=pe)
            try:
                te=dict(os.environ,TEST_DATABASE_URL=u._replace(path='/'+name).geturl(),TEST_REDIS_URL=e['REDIS_URL'].rsplit('/',1)[0]+'/15')
                run(['node','node_modules/vitest/vitest.mjs','run'],env=te)
            finally:run(['dropdb',name],env=pe)
        elif action=='backup':
            dest=LOCAL/('backup-'+str(time.time_ns())+'.dump')
            u=urlsplit(e['DATABASE_URL']);q=parse_qs(u.query)
            pe=dict(e,PGHOST=u.hostname or '127.0.0.1',PGPORT=str(u.port or 5432),PGDATABASE=unquote(u.path.lstrip('/')),PGUSER=unquote(u.username or ''),PGPASSWORD=unquote(u.password or ''))
            for key,var in [('sslmode','PGSSLMODE'),('sslrootcert','PGSSLROOTCERT'),('sslcert','PGSSLCERT'),('sslkey','PGSSLKEY')]:
                if key in q:pe[var]=q[key][0]
            temp=dest.with_suffix('.partial')
            run(['pg_dump','-Fc','-f',str(temp)],env=pe);temp.rename(dest);print(dest)
        else:
            if e['VN_MODE']!='demo':fail('La prueba de restauración solo admite modo demo.')
            u=urlsplit(e['DATABASE_URL']);name='restore_'+secrets.token_hex(6)
            pe=dict(e,PGHOST=u.hostname,PGPORT=str(u.port),PGUSER=u.username,PGPASSWORD=u.password)
            dumps=sorted(LOCAL.glob('backup-*.dump'))
            if not dumps:fail('Ejecuta backup primero.')
            run(['createdb',name],env=pe)
            try:
                run(['pg_restore','--exit-on-error','-d',name,str(dumps[-1])],env=pe)
                run(['psql','-XAt','-d',name,'-c','SELECT count(*) FROM vn_gift'],env=pe)
            finally:run(['dropdb',name],env=pe)
            print('Restauración verificada en base desechable.')
if __name__=='__main__':
    signal.signal(signal.SIGTERM,lambda *_:sys.exit(0))
    try:main()
    except KeyboardInterrupt:pass
