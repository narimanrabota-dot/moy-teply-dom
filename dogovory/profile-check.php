<?php
declare(strict_types=1);
ini_set('display_errors','0');
header("Cache-Control: no-store, private, max-age=0");
header("Referrer-Policy: no-referrer");
header("X-Robots-Tag: noindex, nofollow, noarchive");
header("X-Content-Type-Options: nosniff");
header("X-Frame-Options: DENY");
header("Cross-Origin-Opener-Policy: same-origin");
header("Cross-Origin-Resource-Policy: same-origin");
header("Content-Security-Policy: default-src 'none'; script-src 'sha256-sXaI11dGmVJ7Ja292lG249cXT5Bs1UOAb0OMjHHqHtA=' 'sha256-4VEy4kKgRSb3VeQZIZJ1WlQLQf0HItORjmnhEt0iwdo=' 'sha256-qYxdvk6pmJlxf0vsB305ja5c6+YfFrQb3XKfho+66LQ='; style-src 'sha256-x6vZZk71U9Vr5SEd5ij4rCw2Y68ZhK5JktJ3KLY55GA='; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'");
function refuseProfileReader(): never {
    http_response_code(403);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'Проверка недоступна. Убедитесь, что «Договоры» уже открыты в этом браузере под вашим кодом. Сохраните изменения. Не закрывайте договор и не очищайте данные.';
    exit;
}
// A link opened from a chat can have an external initiator even after login.
// The first request remains denied. This static page has no script, automatic
// navigation, session creation, reader code, user input or profile information.
function showProfileEntry(): never {
    http_response_code(403);
    header('Content-Type: text/html; charset=utf-8');
    header("Content-Security-Policy: default-src 'none'; script-src 'none'; style-src 'sha256-x6vZZk71U9Vr5SEd5ij4rCw2Y68ZhK5JktJ3KLY55GA='; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'");
    echo <<<'ENTRY'
<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Договоры · Начало проверки</title><style>
*{box-sizing:border-box}body{margin:8vh auto;padding:0 20px;max-width:680px;background:#f4f7fb;color:#173351;font:16px/1.5 system-ui}
main{background:white;border:1px solid #d5e0ec;padding:clamp(16px,4vw,36px);border-radius:16px}h1{font-size:24px;margin:0}
p{margin:12px 0}label{display:block;font-weight:600;margin:16px 0 5px}
input,button{padding:10px 12px;font:inherit;border:1px solid #9db4cc;border-radius:8px;color:inherit;background:white}
input,textarea{width:100%}button{cursor:pointer;font-size:15px;margin:6px 6px 0 0;max-width:100%}
textarea{font:14px/1.45 system-ui;color:inherit;padding:10px;border:1px solid #9db4cc;border-radius:8px;resize:vertical}
#localCode{width:90px;letter-spacing:4px}small{display:block;color:#434f61;margin:8px 0}
#save{background:#145ba4;color:white;border-color:#145ba4}button:disabled{opacity:.55}
output{display:block;white-space:pre-line;margin-top:18px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px}
[hidden]{display:none!important}
</style></head>
<body><main><h1>Проверка шаблонов</h1>
<p>Вы открыли ссылку извне. Продолжите проверку на сайте «Договоры» в том браузере, где обычно работаете.</p>
<p><a href="/dogovory/profile-check.php">Перейти к проверке</a></p>
<small>Оставьте договор открытым. На этом шаге данные ещё не проверялись.</small>
</main></body></html>
ENTRY;
    exit;
}
try {
    if (($_SERVER['HTTPS']??'')!=='on' || ($_SERVER['HTTP_HOST']??'')!=='moy-teply-dom.ru' ||
        ($_SERVER['REQUEST_METHOD']??'')!=='GET' || ($_SERVER['REQUEST_URI']??'')!=='/dogovory/profile-check.php' ||
        ($_SERVER['HTTP_SEC_FETCH_DEST']??'')!=='document' || ($_SERVER['HTTP_SEC_FETCH_MODE']??'')!=='navigate' ||
        $_GET || $_POST || $_FILES || (int)($_SERVER['CONTENT_LENGTH']??0)!==0) refuseProfileReader();
    $site=$_SERVER['HTTP_SEC_FETCH_SITE']??'';
    if (in_array($site,['cross-site','same-site'],true)) showProfileEntry();
    if (!in_array($site,['same-origin','none'],true)) refuseProfileReader();
    $doc=rtrim($_SERVER['DOCUMENT_ROOT']??'','/');
    if (!$doc || realpath($doc)!==$doc || __FILE__!==$doc.'/dogovory/profile-check.php') refuseProfileReader();
    $private=dirname($doc,2).'/dogovory-data';
    $file=$private.'/config.json';
    if (realpath($private)!==$private || !is_dir($private) || !is_writable($private) ||
        (fileperms($private)&0077)!==0 || !is_file($file) || is_link($file) || !is_readable($file) ||
        is_link(__DIR__.'/lib.php') || !is_file(__DIR__.'/lib.php')) refuseProfileReader();
    define('DOGOVORY',1);
    require_once __DIR__.'/lib.php';
    if (empty($_COOKIE[COOKIE]) || !is_string($_COOKIE[COOKIE]) || !logged_in()) refuseProfileReader();
} catch (Throwable $e) {refuseProfileReader();}
header('Content-Type: text/html; charset=utf-8');
?><!doctype html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-sXaI11dGmVJ7Ja292lG249cXT5Bs1UOAb0OMjHHqHtA=' 'sha256-4VEy4kKgRSb3VeQZIZJ1WlQLQf0HItORjmnhEt0iwdo=' 'sha256-qYxdvk6pmJlxf0vsB305ja5c6+YfFrQb3XKfho+66LQ='; style-src 'sha256-x6vZZk71U9Vr5SEd5ij4rCw2Y68ZhK5JktJ3KLY55GA='; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'">
<title>Договоры · Проверка копии</title>
<style>
*{box-sizing:border-box}body{margin:8vh auto;padding:0 20px;max-width:680px;background:#f4f7fb;color:#173351;font:16px/1.5 system-ui}
main{background:white;border:1px solid #d5e0ec;padding:clamp(16px,4vw,36px);border-radius:16px}h1{font-size:24px;margin:0}
p{margin:12px 0}label{display:block;font-weight:600;margin:16px 0 5px}
input,button{padding:10px 12px;font:inherit;border:1px solid #9db4cc;border-radius:8px;color:inherit;background:white}
input,textarea{width:100%}button{cursor:pointer;font-size:15px;margin:6px 6px 0 0;max-width:100%}
textarea{font:14px/1.45 system-ui;color:inherit;padding:10px;border:1px solid #9db4cc;border-radius:8px;resize:vertical}
#localCode{width:90px;letter-spacing:4px}small{display:block;color:#434f61;margin:8px 0}
#save{background:#145ba4;color:white;border-color:#145ba4}button:disabled{opacity:.55}
output{display:block;white-space:pre-line;margin-top:18px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px}
[hidden]{display:none!important}
</style></head>
<body><main><h1>Проверка шаблонов</h1>
<p id="intro"><strong>Оставьте вкладку с договором открытой.</strong> Если есть несохранённые изменения или идёт отправка, отложите проверку. Если пропали шаблоны, ничего не записывайте поверх них и сообщите руководителю.</p>
<p id="checkHelp">Для проверки нужен тот же компьютер и профиль браузера. Пока идёт проверка, не меняйте договоры. Данные останутся у вас.</p>
<section id="choose" hidden>
<label for="localCode">Ваш прежний трёхзначный код</label>
<input id="localCode" type="password" maxlength="3" inputmode="numeric" autocomplete="off" spellcheck="false">
<button id="selectProfile" type="button">Продолжить</button>
<small>Введите свой код, даже если вы уже вошли. Он останется на устройстве. Новый профиль не создаётся.</small>
</section>
<button id="inspect" hidden>Проверить мой профиль</button>
<section id="backup" hidden>
<p id="folderHelp">Выберите пустую личную папку, которая не синхронизируется с облаком. Браузер не видит полный путь к ней. Для продолжения выберите ту же папку. Сохраните парольную фразу отдельно. Без неё копию не открыть.</p>
<label for="phrase">Отдельная парольная фраза от 16 символов</label>
<input id="phrase" type="password" maxlength="256" autocomplete="new-password" spellcheck="false">
<button id="save">Сохранить или продолжить</button>
<button id="verify">Проверить копию</button>
<button id="restore" hidden>Восстановить на пустом стенде</button>
</section>
<output id="result" aria-live="polite"></output>
<details hidden id="details"><summary>Контрольные суммы</summary><pre id="info"></pre></details>
<button id="summary" hidden>Подготовить обезличенную сводку</button>
<section id="receipt" hidden>
<label for="summaryText">Сводка для сверки</label>
<small>Сравните суммы в исходном браузере и на стенде. Сводка не подтверждает, что есть все ожидаемые договоры. Архив, пароль и код никому не отправляйте.</small>
<textarea id="summaryText" rows="12" readonly spellcheck="false"></textarea>
</section>
</main><script>// Отдельный читатель до открытия любой версии основной формы. Не инициирует
// вход, миграцию, выдачу номера, фоновые запросы, очистку или запись в профиль.
const isolatedCopy=location.hostname==="127.0.0.1"&&location.pathname==="/restore/";
// Выбор коллекции в памяти одной вкладки. На обычном сайте никогда не
// меняем ни вход, ни локальный список кодов, даже если хранилище заполнено.
const validReaderUser=u=>typeof u==="string"&&/^[a-f0-9]{64}$/.test(u);
function readSelection(){
  try {
    if(!isSecureContext || top!==self)return null;
    const active=localStorage.getItem("marsel_session"),epoch=localStorage.getItem("marsel_epoch_v2");
    if(active!==null&&!validReaderUser(active))return null;
    if(isolatedCopy && (active!==null || epoch!==null || localStorage.getItem("marsel_pins")!==null))return null;
    return {active,epoch};
  } catch {return null;}
}
// Даже прежняя активная сессия на общем компьютере не выбирает профиль
// автоматически. До явного ввода кода не читаем хранилища браузера.
let readerState=null,currentUser=null;
const tplStoreKey=()=>"marsel_contract_templates__"+currentUser;
let readerInvalid=false;
function registeredHere(user){
  try{
    const codes=JSON.parse(localStorage.getItem("marsel_pins")||"[]");
    return Array.isArray(codes)&&codes.includes(user);
  }catch{return false;}
}
function sameReaderProfile(user) {
  if(!readerState||readerInvalid||currentUser!==user||!validReaderUser(user))return false;
  const state=readSelection();
  if(!state||state.active!==readerState.active||state.epoch!==readerState.epoch)return false;
  return isolatedCopy || ((!state.active||state.active===user)&&registeredHere(user));
}
async function selectKnownProfile(pin){
  if(readerInvalid||currentUser||!/^\d{3}$/.test(pin))return false;
  readerState=readSelection();
  if(!readerState){readerInvalid=true;return false;}
  const raw=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(pin));
  const selected=Array.from(new Uint8Array(raw),b=>b.toString(16).padStart(2,"0")).join("");
  if(!isolatedCopy && ((readerState.active && readerState.active!==selected)||!registeredHere(selected)))return false;
  if(currentUser||readerInvalid)return false;
  currentUser=selected;
  if(!sameReaderProfile(selected)){currentUser=null;return false;}
  return true;
}
window.addEventListener("storage",e=>{
  if(!e.key||["marsel_session","marsel_epoch_v2","marsel_pins"].includes(e.key))readerInvalid=true;
});
let connection;
async function openTemplateDb(){
  if(connection)return Promise.resolve(connection);
  const canList=typeof indexedDB.databases==="function";
  if(!isolatedCopy && canList &&
    !(await indexedDB.databases()).some(db=>db.name==="marsel_contract_templates")) return null;
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open("marsel_contract_templates",1);
    let cancelledEmptyCreation=false;
    request.onupgradeneeded=event=>{
      // Если перечень баз недоступен, только эта попытка создать новую
      // пустую базу доказывает её отсутствие. Не оставляем её на устройстве.
      cancelledEmptyCreation=!isolatedCopy&&!canList&&event.oldVersion===0&&
        event.newVersion===1&&request.result.objectStoreNames.length===0;
      request.transaction.abort();
    };
    request.onblocked=()=>reject(new Error("Хранилище занято. Оставьте договор открытым. Дождитесь окончания сохранения и повторите проверку. Если это не помогло, сообщите руководителю."));
    request.onerror=event=>{
      if(cancelledEmptyCreation&&request.error?.name==="AbortError"){
        event.preventDefault();
        resolve(null);
        return;
      }
      reject(new Error("Хранилище не найдено или недоступно. Проверьте прежний браузер и профиль."));
    };
    request.onsuccess=()=>{
      connection=request.result;
      connection.onversionchange=()=>{connection.close();connection=null;};
      resolve(connection);
    };
  });
}
</script><script>/* Снимок собственной локальной коллекции. Код не читает cookies, чужие записи
   и параметры подключения. Не требует обновления схемы основной базы. */
const ProfileCopy = (() => {
  "use strict";
  const enc = new TextEncoder(), dec = new TextDecoder("utf-8",{fatal:true});
  const bytes = x => enc.encode(JSON.stringify(x));
  const hex = a => Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,"0")).join("");
  const sum = async a => hex(await crypto.subtle.digest("SHA-256",a));
  const requireOk = (v,msg="Копия неполная или повреждена.") => { if (!v) throw new Error(msg); };
  const names = ["days-proof-v1","late-proof-v1"];
  const storage = "templates", dbName = "marsel_contract_templates";
  function profile() {
    const user = currentUser, owner = tplStoreKey();
    requireOk(user,"Обновление отложите. Не найден активный профиль. Проверьте прежний браузер и профиль. Не очищайте данные.");
    const session = typeof sessionToken==="function" ? sessionToken() : null;
    const generation = localStorage.getItem("marsel_epoch_v2");
    const valid = () => user && /^[a-f0-9]{64}$/.test(user) && user===currentUser &&
      owner==="marsel_contract_templates__"+user &&
      (typeof sameReaderProfile==="function"?sameReaderProfile(user):localStorage.getItem("marsel_session")===user) &&
      localStorage.getItem("marsel_epoch_v2")===generation &&
      (typeof sameSession!=="function" || sameSession(session));
    const guard = () => requireOk(valid(),"Выбран другой профиль. Операция остановлена.");
    guard();
    return {user,owner,guard,space:"v2/"+owner,sig:"marsel_facsimile/v2/"+user+"/"};
  }
  function localRows(p) {
    const pairs = [[["legacy"],p.owner],[["validation"],p.owner+":validation-log"]];
    for (let i=0;i<localStorage.length;i++) {
      const k=localStorage.key(i);
      if (k?.startsWith(p.sig)) pairs.push([["signature",k.slice(p.sig.length)],k]);
    }
    return pairs.map(([key,k])=>({key,value:localStorage.getItem(k)})).filter(r=>r.value!==null)
      .sort((a,b)=>indexedDB.cmp(a.key,b.key));
  }
  const sources = p => [
    ["list1",p.owner],["list2",p.space],["history","late-decisions/v1/"+p.owner],
    ["body1",[p.owner]],["body2",[p.space]],["previous",["previous",p.space]],
    ["import",["import",p.space]],["import-body",["import-body",p.space]],...names.map(n=>[n,[n,p.owner]])
  ];
  // Все запросы ставятся в очередь синхронно. Вне транзакции обрабатываем
  // уже полученную неизменяемую копию. Нет загрузки таблицы чужих профилей.
  async function snapshot(p) {
    p.guard();
    const db=await openTemplateDb(), local=localRows(p);
    if(!db) {
      p.guard();
      // Может остаться только подпись или журнал. Их можно сохранить, но
      // выдавать такой снимок за полный набор шаблонов нельзя.
      requireOk(local.length,"Обновление отложите. Не найдены ни база, ни прежние шаблоны. Проверьте прежний профиль.");
      return local;
    }
    const rows=await new Promise((resolve,reject)=>{
      const tx=db.transaction(storage,"readonly"),store=tx.objectStore(storage), out=[];
      tx.oncomplete=()=>resolve(out.sort((a,b)=>indexedDB.cmp(a.key,b.key)));
      tx.onabort=()=>reject(tx.error || new Error("База недоступна."));
      for (const [type,prefix] of sources(p)) {
        const path=Array.isArray(prefix);
        const range=path ? IDBKeyRange.bound(prefix,[...prefix,[]],false,true) : IDBKeyRange.only(prefix);
        const req=store.openCursor(range);
        req.onsuccess=()=>{
          const c=req.result;
          if (!c) return;
          const key=[type,...(path ? c.key.slice(prefix.length) : [])], value=c.value;
          if (names.includes(type)) {
            if (value?.owner!==p.owner) {tx.abort();return;}
            delete value.owner;
          }
          out.push({key,value});
          c.continue();
        };
      }
    });
    p.guard();
    requireOk(JSON.stringify(local)===JSON.stringify(localRows(p)),"Во время чтения изменились данные. Повторите проверку.");
    return [...local,...rows];
  }
  // У фото могут быть незаполненные ячейки. JSON.stringify сам заменил бы
  // их на null. Сохраняем длину, тип и только собственные поля в исходном порядке.
  function pack(v) {
    if(v===undefined)return ["u"];
    if(v===null || ["string","boolean"].includes(typeof v) || Number.isFinite(v))return v;
    requireOk(v && (Array.isArray(v)||Object.getPrototypeOf(v)===Object.prototype),"Неизвестный формат записи. Оригинал сохранён.");
    const pairs=Object.entries(v).map(([k,x])=>{
      requireOk(!/^(?:__proto__|prototype|constructor|pin|password|token|accessToken|refreshToken|cookie|session|__session|authorization|api[_-]?key|secret)$/i.test(k),"Неожиданное служебное поле.");
      return [k,pack(x)];
    });
    return Array.isArray(v)?["a",pairs,v.length]:["o",pairs];
  }
  function unpack(v) {
    if(!Array.isArray(v))return v;
    if(v[0]==="u")return undefined;
    requireOk(v[0]==="o"||v[0]==="a");
    const result=Object.fromEntries(v[1].map(([k,x])=>[k,unpack(x)]));
    if(v[0]==="o")return result;
    requireOk(Number.isSafeInteger(v[2])&&v[2]>=0&&v[2]<1000000&&Object.keys(result).every(k=>/^[0-9]+$/.test(k)&&+k<v[2]));
    return Object.assign(new Array(v[2]),result);
  }
  function encode(row) {
    const {key,value}=row, proof=names.includes(key[0]), file=proof && value.blob;
    const raw=proof ? {...value,blob:null} : value;
    const meta=bytes([key,pack(raw),file ? [file.type,file.size] : null]);
    if(proof) requireOk(file instanceof Blob && !(file instanceof File));
    const len=new Uint8Array(4);new DataView(len.buffer).setUint32(0,meta.length);
    return new Blob(file ? [len,meta,file] : [len,meta]);
  }
  async function decode(blob) {
    const n=new DataView(await blob.slice(0,4).arrayBuffer()).getUint32(0);
    requireOk(n<=blob.size-4);
    const [key,packed,binary]=JSON.parse(dec.decode(await blob.slice(4,4+n).arrayBuffer()));
    const value=unpack(packed);
    requireOk(Array.isArray(key)&&key.length>0);
    if (binary) {
      requireOk(names.includes(key[0]) && blob.size===n+4+binary[1]);
      value.blob=blob.slice(n+4,blob.size,binary[0]);
      requireOk(value.blob.size===binary[1] && value.blob.type===binary[0],"Не удалось извлечь вложение.");
      requireOk(await sum(await value.blob.arrayBuffer())===value.digest,"Не совпало содержимое вложения.");
    } else requireOk(blob.size===n+4);
    return {key,value};
  }
  async function inventory(rows,byRecord=null) {
    const report={legacy:0,v1:0,v2:0,drafts:0,previous:0,history:0,proofs:0,signatures:0,images:0,
      plans:0,crops:0,facades:0,originals:0,hidden:0,unreadable:0,orphans:0,records:rows.length};
    const all=new Map(rows.map(r=>[JSON.stringify(r.key),r.value]));
    const linked=new Set(),digests=[],photos=[],headers=[],bodies=[];
    requireOk(all.size===rows.length);
    async function pictures(data,signature=false) {
      const facade=data.__exterior || [], originals=data.__exteriorOriginals || [];
      requireOk(Array.isArray(facade) && Array.isArray(originals));
      if(!signature && data.__floorPlan)report.plans++;
      if(data.__floorPlanCropped)report.crops++;
      report.facades+=facade.filter(Boolean).length;
      report.originals+=originals.filter(Boolean).length;
      if(data.__exteriorOn===false)report.hidden+=facade.filter(Boolean).length;
      for (const v of [data.__floorPlan,data.__floorPlanCropped,...facade,...originals]) {
        if (v==null || v==="") continue;
        if (typeof v!=="string" || !v.startsWith("data:image/")){report.unreadable++;continue;}
        try {
          const image=Uint8Array.from(atob(v.split(",")[1]),c=>c.charCodeAt(0));
          photos.push(await sum(image));
          const bitmap=await createImageBitmap(new Blob([image]));bitmap.close();
          report.images++;
        } catch {report.unreadable++;}
      }
    }
    for (const row of rows) {
      const {key,value}=row, [tag,id]=key;
      const hash=await sum(await encode(row).arrayBuffer());
      if(byRecord)byRecord.set(JSON.stringify(key),hash);
      digests.push(hash);
      try {
        if (tag==="legacy" || tag==="list1" || tag==="list2") {
          const list=tag==="legacy" ? JSON.parse(value) : value;
          requireOk(Array.isArray(list));headers.push(hash);
          const ids=new Set();
          for (const h of list) {
            if (!h?.id || !["string","number"].includes(typeof h.id) ||
              (tag!=="legacy" && ids.has(h.id))) {report.unreadable++;continue;}
            ids.add(h.id);
            if (tag==="legacy") {
              report.legacy++;
              try {
                requireOk(h.data && typeof h.data==="object" && !Array.isArray(h.data) && Object.keys(h.data).length);
                bodies.push(await sum(bytes(h.data)));await pictures(h.data);
              } catch {report.unreadable++;}
            } else {
              const k=JSON.stringify([tag==="list1"?"body1":"body2",h.id]);
              linked.add(k);
              if (!all.has(k)) report.unreadable++;
              if (tag==="list1") report.v1++; else if (h.pending) report.drafts++; else report.v2++;
              for (const [field,t] of [["proofId",names[0]],["lateProofId",names[1]]])
                if(h[field]&&!all.has(JSON.stringify([t,h[field]]))) report.unreadable++;
            }
          }
        } else if (["body1","body2","previous"].includes(tag)) {
          requireOk(value&&typeof value==="object"&&!Array.isArray(value)&&Object.keys(value).length);
          bodies.push(hash);
          if(tag==="previous") report.previous++;
          await pictures(value);
        } else if(names.includes(tag)) {
          requireOk(value.blob.size && value.id===id && value.mime===value.blob.type &&
            value.digest===await sum(await value.blob.arrayBuffer()));
          report.proofs++;
        } else if(tag==="signature") {
          const s=JSON.parse(value);requireOk(s.id && /^data:image\//.test(s.url));
          await pictures({__floorPlan:s.url},true);report.signatures++;
        } else if(tag==="history") {requireOk(Array.isArray(value));report.history=value.length;}
        else if(tag==="validation") requireOk(Array.isArray(JSON.parse(value)));
        else requireOk(["import","import-body"].includes(tag));
      } catch { report.unreadable++; }
    }
    report.orphans=rows.filter(({key})=>["body1","body2"].includes(key[0])&&!linked.has(JSON.stringify(key))).length;
    for(const [name,items] of Object.entries({headers,bodies,photos,all:digests}))report[name]=await sum(bytes(items));
    return report;
  }
  // Одна пустая папка на снимок. Повторный запуск читает только проверенные
  // части. В именах нет ни ФИО, ни номеров, ни отпечатка исходного профиля.
  const partSize=4*1024*1024, format="mtd-copy-1";
  async function file(dir,name) {
    try {return await (await dir.getFileHandle(name)).getFile();}
    catch(e) {if(e.name==="NotFoundError")return null;throw e;}
  }
  async function put(dir,name,body) {
    const handle=await dir.getFileHandle(name,{create:true});
    const writer=await handle.createWritable();
    try {await writer.write(body); await writer.close();}
    catch(e) {await writer.abort().catch(()=>{});throw e;}
    return handle.getFile();
  }
  async function vault(dir,password,p,create) {
    requireOk(password.length>=16 && password.trim().length>=16,"Укажите отдельную парольную фразу от 16 символов.");
    let saltFile=await file(dir,"mtd.salt");
    if(!saltFile){
      requireOk(create,"Выберите папку с копией.");
      for await(const entry of dir.keys()) requireOk(false,"Выберите пустую папку для новой копии.");
      p.guard();
      saltFile=await put(dir,"mtd.salt",crypto.getRandomValues(new Uint8Array(16)));
    }
    requireOk(saltFile.size===16);
    const salt=await saltFile.arrayBuffer();
    const base=await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveKey"]);
    const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:600000,hash:"SHA-256"},
      base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
    // Идентификатор профиля участвует только в проверке подлинности.
    // Он не попадает ни в содержимое, ни в заголовок копии.
    const options=(name,iv)=>({name:"AES-GCM",iv,additionalData:bytes([format,name,p.owner])});
    async function read(name) {
      p.guard();
      const f=await file(dir,name);
      if(!f || f.size===0) return null;
      requireOk(f.size>=28 && f.size<=partSize+28);
      const raw=new Uint8Array(await f.arrayBuffer());
      try { return await crypto.subtle.decrypt(options(name,raw.slice(0,12)),key,raw.slice(12)); }
      catch {throw new Error("Проверьте профиль и парольную фразу. Возможно, часть копии повреждена.");}
    }
    let reused=0;
    async function write(name,data) {
      requireOk(data.byteLength<=partSize);
      const prior=await read(name);
      if(prior) {
        requireOk(await sum(prior)===await sum(data),"В папке другой снимок. Выберите пустую папку.");
        reused++;return;
      }
      const iv=crypto.getRandomValues(new Uint8Array(12));
      const cipher=await crypto.subtle.encrypt(options(name,iv),key,data);
      p.guard();
      await put(dir,name,new Blob([iv,cipher]));
      const verify=await read(name);
      requireOk(verify && await sum(verify)===await sum(data));
    }
    return {read,write,get reused(){return reused;}};
  }
  const partName=(i,j)=>"mtd-"+i+"-"+j+".part";
  const sandbox=()=>location.hostname==="127.0.0.1"&&location.pathname==="/restore/";
  let restoredHere=false;
  async function openCopy(p,safe,byRecord=null) {
    const final=await safe.read("mtd.complete"), index=await safe.read("mtd.index");
    requireOk(final && index && dec.decode(final)===await sum(index),"Копирование не завершено. Продолжите в той же папке.");
    const {schema,report,lengths}=JSON.parse(dec.decode(index)),rows=[];
    requireOk(schema===format&&lengths.length===report.records);
    for(let i=0;i<lengths.length;i++){
      const parts=[],size=lengths[i];
      requireOk(Number.isSafeInteger(size)&&size>0);
      for(let j=0;j*partSize<size;j++){
        const raw=await safe.read(partName(i,j));
        requireOk(raw&&raw.byteLength===Math.min(partSize,size-j*partSize));
        parts.push(raw);
      }
      rows.push(await decode(new Blob(parts)));
    }
    const result=await inventory(rows,byRecord);
    p.guard();
    const difference=Object.keys(result).filter(k=>report[k]!==result[k]);
    requireOk(!difference.length,"Ошибка сверки копии ("+difference.join(", ")+"). Оригинал сохранён.");
    // Возвращаем только заново рассчитанные счётчики и контрольные суммы.
    return {rows,report:result};
  }
  async function save(dir,password,progress=()=>{}) {
    requireOk(!sandbox(),"На стенде доступно только восстановление.");
    const p=profile(),rows=await snapshot(p);
    requireOk(rows.length,"Для выбранного профиля нет данных. Сверьте браузер и код.");
    const report=await inventory(rows),safe=await vault(dir,password,p,true);
    const index=bytes({schema:format,report,lengths:rows.map(r=>encode(r).size)});
    await safe.write("mtd.index",index);
    for(let i=0;i<rows.length;i++){
      const body=encode(rows[i]);
      for(let j=0;j*partSize<body.size;j++){
        p.guard();
        await safe.write(partName(i,j),await body.slice(j*partSize,(j+1)*partSize).arrayBuffer());
        progress(i+1,rows.length);
      }
    }
    const after=await inventory(await snapshot(p));
    requireOk(report.all===after.all,"Исходник изменился. Для новой редакции выберите другую папку.");
    await safe.write("mtd.complete",enc.encode(await sum(index)));
    const verified=await openCopy(p,safe);
    return {...verified.report,reused:safe.reused};
  }
  async function verify(dir,password) {
    const p=profile(), safe=await vault(dir,password,p,false);
    return (await openCopy(p,safe)).report;
  }
  // Целостность архива и его актуальность проверяются независимо. Для сравнения
  // нужен свежий снимок того же профиля, а не результат предыдущего нажатия.
  async function compareCurrent(dir,password) {
    requireOk(!sandbox(),"Сравнение с оригиналом доступно только в исходном браузере.");
    const p=profile(),safe=await vault(dir,password,p,false);
    const archived=new Map(),live=new Map();
    const copy=(await openCopy(p,safe,archived)).report;
    let current=null;
    try { current=await inventory(await snapshot(p),live); }
    catch { /* Архив прочитан, но подтвердить совпадение с источником нельзя. */ }
    p.guard();
    const match=current===null ? null : Object.keys(current).every(k=>copy[k]===current[k]);
    if(match!==false)return {copy,current,match};
    // После перехода v1 → v2 прежние записи могут сохраниться целиком,
    // а новые добавиться. Это всё равно не совпадение полного снимка.
    const delta={same:0,missing:0,changed:0,added:0};
    for(const [key,digest] of archived){
      if(!live.has(key))delta.missing++;
      else if(live.get(key)===digest)delta.same++;
      else delta.changed++;
    }
    delta.added=live.size-delta.same-delta.changed;
    return {copy,current,match,delta};
  }
  async function restoreSandbox(){throw new Error("На сайте восстановление запрещено.");}
  async function inspect() {
    requireOk(!sandbox()||restoredHere,"Сначала полностью восстановите копию на пустом стенде.");
    const p=profile(),report=await inventory(await snapshot(p));
    p.guard();return report;
  }
  return Object.freeze({inspect,save,verify,compareCurrent,restoreSandbox});
})();
</script><script>(() => {
  const ui=id=>document.getElementById(id);
  const buttons=document.querySelectorAll("button");
  const hint=msg=>{ui("result").textContent=msg;};
  const noTemplates=r=>!r.legacy&&!r.v1&&!r.v2;
  const counts={
    legacy:"Прежнее хранилище",v1:"Шаблоны v1",v2:"Шаблоны v2",drafts:"Черновики",
    previous:"Предыдущие редакции",history:"История",proofs:"Вложения",signatures:"Подписи",
    images:"Вхождения изображений",records:"Записи",unreadable:"Ошибки чтения",orphans:"Без заголовка"
  };
  const sums={headers:"Заголовки",bodies:"Содержимое",photos:"Изображения",all:"Весь снимок"};
  const stage={
    inspect:"Опись исходного профиля",save:"Запись копии",verify:"Сверка с исходным профилем",
    restore:"Восстановление на отдельном стенде",archive:"Только проверка архива"
  };
  let last;
  function warning(report,comparison){
    if(comparison?.match===null)
      return "Обновление отложите. Не удалось прочитать текущий профиль. Сохраните копию и повторите проверку.";
    if(report.unreadable||report.orphans||comparison?.current?.unreadable||comparison?.current?.orphans)
      return "Обновление отложите. Есть неполные записи. Сохраните данные и сообщите руководителю.";
    if(comparison && noTemplates(comparison.current))
      return "Обновление отложите. В текущем профиле не найдены сохранённые шаблоны. Проверьте прежний браузер и профиль. Сохраните копию.";
    if(comparison?.delta && !comparison.delta.missing && !comparison.delta.changed && comparison.delta.added)
      return "Обновление отложите. Все записи прежней копии на месте, но появились новые. Сохраните прежнюю копию и сделайте свежую в другой папке.";
    if(comparison?.match===false)
      return "Обновление отложите. Копия отличается от текущего профиля. Сохраните прежнюю копию, сделайте новую в пустой папке и проверьте её.";
    if(noTemplates(report))
      return "Обновление отложите. Сохранённые шаблоны не найдены. Проверьте прежний браузер и профиль.";
    return "";
  }
  function clearReport(){
    last=null;
    ui("details").hidden=ui("receipt").hidden=ui("summary").hidden=true;
    ui("info").textContent=ui("summaryText").value="";
  }
  function checkSelection(){
    if(!sameReaderProfile(currentUser))throw new Error("Выбран другой профиль. Операция остановлена.");
  }
  function record(action,report=null,stop=true,delta=null){
    last={action,report,stop,delta};
    ui("summary").hidden=false;
  }
  async function summary(){
    // Выборка только из фиксированного списка полей. В отчёт не передаются
    // объекты архива, произвольные сообщения об ошибке и значения профиля.
    const check=last;
    ui("receipt").hidden=true;
    ui("summaryText").value="";
    checkSelection();
    const lines=["Договоры · "+stage[check.action]];
    let report=check.report,stop=check.stop;
    if(report && check.action!=="archive"){
      const fresh=await ProfileCopy.inspect();
      checkSelection();
      if(last!==check||Object.keys(fresh).some(k=>fresh[k]!==report[k])){
        clearReport();
        hint("Обновление отложите. Данные изменились. Повторите проверку копии.");
        record(check.action);
        stop=true;report=null;
      }
    }
    const result=stop?"Обновление отложить. Сверка не пройдена.":
      check.action==="restore"?"Восстановленные записи совпали с архивом.":
      check.action==="verify"?"В момент сверки архив совпал с исходным профилем.":
      "Нужны сверка с исходным профилем и отдельное восстановление.";
    lines.push(result);
    if(report){
      if(check.delta){
        for(const [k,label] of Object.entries({same:"Совпали",missing:"Отсутствуют",changed:"Изменились",added:"Добавлены"})){
          if(!Number.isSafeInteger(check.delta[k])||check.delta[k]<0)throw new Error("Проверьте счётчики.");
          lines.push(label+" — "+check.delta[k]);
        }
      }
      for(const [k,label] of Object.entries(counts)){
        if(!Number.isSafeInteger(report[k])||report[k]<0)throw new Error("Проверьте счётчики.");
        lines.push(label+" — "+report[k]);
      }
      if(!stop){
        lines.push("SHA-256");
        for(const [k,label] of Object.entries(sums)){
          if(typeof report[k]!=="string"||!/^[a-f0-9]{64}$/.test(report[k]))throw new Error("Проверьте контрольные суммы.");
          lines.push(label+" — "+report[k]);
        }
      }
    }
    ui("summaryText").value=lines.join("\n");
    ui("receipt").hidden=false;
    ui("summaryText").focus();
    ui("summaryText").select();
  }
  function ready(){
    ui("choose").hidden=readerInvalid||!!currentUser;
    ui("inspect").hidden=!currentUser||isolatedCopy;
    ui("restore").hidden=!isolatedCopy;
    ui("save").hidden=true;
    ui("backup").hidden=!isolatedCopy||!currentUser;
    if(isolatedCopy){
      ui("checkHelp").hidden=true;
      ui("intro").textContent="Восстановление в отдельном пустом профиле браузера. Используйте тот же код, что и при сохранении копии. Рабочий сайт не изменится.";
      ui("folderHelp").textContent="Введите парольную фразу и выберите папку с копией. Проверка архива сама по себе не восстанавливает записи.";
      ui("verify").textContent="Проверить только архив";
    }
    if(readerInvalid)hint("Обновление отложите. Проверьте адрес, исходный браузер и доступ к хранилищу. Для восстановления нужен отдельный пустой профиль.");
  }
  function invalidate(){
    clearReport();
    ui("phrase").value=ui("localCode").value="";
    ui("choose").hidden=ui("backup").hidden=ui("inspect").hidden=true;
    hint("Профиль изменился. Закройте проверку и откройте её заново.");
  }
  window.addEventListener("storage",e=>{
    if(readerInvalid)invalidate();
    else if(currentUser && (e.key===tplStoreKey()||e.key===tplStoreKey()+":validation-log"||
      e.key?.startsWith("marsel_facsimile/v2/"+currentUser+"/"))){
      clearReport();
      hint("В другой вкладке изменились данные. Повторите проверку.");
    }
  });
  window.addEventListener("pagehide",()=>{
    readerInvalid=true;currentUser=null;invalidate();connection?.close();
  });
  ui("localCode").onkeydown=e=>{if(e.key==="Enter")ui("selectProfile").click();};
  ready();
  for(const button of buttons)button.onclick=async()=>{
    const action=button.id,phrase=ui("phrase").value;
    ui("phrase").value="";
    for(const b of buttons)b.disabled=true;
    try{
      if(action==="summary"){await summary();return;}
      clearReport();
      if(action==="selectProfile"){
        const pin=ui("localCode").value;
        ui("localCode").value="";
        if(!await selectKnownProfile(pin)){
          if(readerInvalid)ready();
          else hint("Не удалось выбрать профиль. Проверьте свой код и браузер. Если в нём открыт другой профиль, сообщите руководителю. Ничего не изменено.");
          return;
        }
        ready();
        hint(isolatedCopy?"Для восстановления потребуется парольная фраза.":"Выбран прежний профиль на этом устройстве.");
        return;
      }
      checkSelection();
      let report,comparison;
      if(action==="inspect"){
        hint("Читаю данные этого профиля…");
        // Уже сохранённый архив можно проверить и при недоступном источнике.
        ui("save").hidden=true;
        ui("backup").hidden=false;
        report=await ProfileCopy.inspect();
        ui("save").hidden=false;
      } else {
        if(typeof showDirectoryPicker!=="function") throw new Error("Выбор папки недоступен. Не меняйте браузер и не очищайте данные.");
        if(phrase.trim().length<16)throw new Error("Нужна отдельная парольная фраза от 16 символов.");
        const dir=await showDirectoryPicker({mode:action==="save"?"readwrite":"read"});
        checkSelection();
        if(action==="save"){
          // Браузер сообщает только имя последней папки. Подтверждение
          // владельца нужно и для папки с нейтральным названием.
          if(/icloud|onedrive|dropbox|google[ _-]*drive|яндекс[ ._-]*диск|yandex[ ._-]*disk|облако|cloudstorage|cloud[ ._-]*mail|гугл[ ._-]*диск/i.test(dir.name))
            throw new Error("Папка похожа на облачную. Выберите личную папку без синхронизации. Запись не начата.");
          if(!confirm("Папка находится на этом устройстве, доступна только вам и не синхронизируется с облаком? Если сомневаетесь, нажмите «Отмена»."))
            throw new DOMException("","AbortError");
        }
        hint("Сверяю записи…");
        if(action==="verify"&&!isolatedCopy){
          comparison=await ProfileCopy.compareCurrent(dir,phrase);
          report=comparison.copy;
        }else{
          report=await ProfileCopy[action==="restore"?"restoreSandbox":action](dir,phrase,
            (i,n)=>hint("Проверяю запись "+i+" из "+n));
        }
      }
      checkSelection();
      const state=action==="save"?"Копия сохранена и прочитана.":action==="verify"?
        (comparison?.match?"Копия совпадает с текущим профилем.":"Копия совпадает со своей описью."):
        action==="restore"?"Восстановлено на стенде. Содержимое совпадает.":"Проверен выбранный профиль.";
      const caution=warning(report,comparison);
      hint(state+(caution?"\n"+caution:"")+"\n"+(action==="verify"?"В копии":"В профиле")+
        " из прежних хранилищ — "+report.legacy+" и "+report.v1+". В новой версии — "+report.v2+
        ". Одна запись может быть в нескольких источниках.\nЧерновики — "+report.drafts+
        ". Изображения — "+report.images+". Согласования — "+report.proofs+".\nОшибки чтения — "+
        report.unreadable+". Без заголовка — "+report.orphans+".");
      ui("details").hidden=false;
      ui("info").textContent=JSON.stringify(comparison||report,null,2);
      record(isolatedCopy&&action==="verify"?"archive":action,comparison?comparison.current:report,!!caution,comparison?.delta);
    }catch(e){
      clearReport();
      if(readerInvalid||!sameReaderProfile(currentUser)){invalidate();return;}
      if(e.name==="AbortError"){hint("Отменено. Исходники сохранены.");return;}
      if(action in stage)record(action);
      const problem=e.name==="QuotaExceededError"?"Не хватает места. Не очищайте браузер. Сохраните начатую копию и сообщите руководителю.":
        e.name==="NotAllowedError"?"Нет доступа к папке. Проверьте разрешение на этом устройстве. Не очищайте браузер.":
        e.name==="Error"?e.message:"Не удалось завершить. Сохраните исходники и повторите проверку.";
      hint("Обновление отложите. "+(action==="restore"?"Восстановление не завершено. ":"")+
        problem);
    }
    finally{for(const b of buttons)b.disabled=false;}
  };
})();
</script></body></html>
