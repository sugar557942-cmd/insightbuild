'use client';

import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, ChevronDown, LoaderCircle, Paperclip, X } from 'lucide-react';
import './contact.css';

interface ContactProps {
  content: { title?: string; subtitle?: string; buttonText: string };
  showHeading?: boolean;
}

const MAX_SIZE = 1024 ** 3;
const fields = ['AI·AX 업무 전환', '시장조사 및 분석', 'BM 수립', 'R&D기획', '기타 외주용역', '참여연구원·컨소시엄', '상담 후 결정'];
const inputs = [
  ['name','이름','name','성함'],
  ['company','기업·기관명','organization','소속 또는 예비창업자'],
  ['phone','연락처','tel','010-0000-0000'],
];
type Attachment = { name: string; url: string; objectName: string };

async function upload(file: File, update: (loaded: number)=>void): Promise<Attachment> {
  const meta = await fetch('/api/contact-upload-url', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({filename:file.name, contentType:file.type, size:file.size}),
  });
  if (!meta.ok) throw new Error('upload');
  const {uploadUrl,publicUrl,objectName} = await meta.json();
  return new Promise((resolve,reject)=>{
    const xhr = new XMLHttpRequest();
    xhr.open('PUT',uploadUrl);
    xhr.setRequestHeader('Content-Type',file.type || 'application/octet-stream');
    xhr.upload.onprogress = e=>update(e.loaded);
    xhr.onload = ()=> {
      if (xhr.status>=200 && xhr.status<300) resolve({name:file.name, url:publicUrl, objectName});
      else reject(new Error('upload'));
    };
    xhr.onerror = xhr.onabort = ()=>reject(new Error('upload'));
    xhr.send(file);
  });
}

export default function Contact({ content, showHeading = true }: ContactProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [invalid, setInvalid] = useState('');
  const [uploadCache] = useState(()=>new WeakMap<File,Attachment>());

  function clearFeedback() {
    setError('');
    setInvalid('');
    setSuccess(false);
  }
  function attach(list: File[]) {
    clearFeedback();
    const next = [...files, ...list];
    if (next.length>3) setError('파일은 최대 3개까지 첨부할 수 있습니다.');
    else if (next.reduce((n,f)=>n+f.size,0)>MAX_SIZE) setError('첨부파일 합계가 1GB를 넘습니다. 용량을 줄여 주세요.');
    else if (list.some(file=>file.size===0)) setError('비어 있는 파일은 첨부할 수 없습니다.');
    else setFiles(next);
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || success) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    clearFeedback();
    for (const [key, label] of [['message','문의 내용을'], ...inputs.map(([key,label])=>[key,label+(key==='name'?'을':key==='company'?'을':'를')]), ['field','문의 분야를']]) {
      const value = String(data.get(key)??'').trim();
      if (!value || (key==='phone' && value.replace(/\D/g,'').length<7)) {
        setError(key==='phone'?'답변받을 전화번호를 확인해 주세요.':label+(key==='field'?' 선택해 주세요.':' 입력해 주세요.'));
        setInvalid(key);
        (form.elements.namedItem(key) as HTMLElement)?.focus();
        return;
      }
      data.set(key,value);
    }
    let uploading = !!files.length;
    try {
      const attachments: Attachment[] = [];
      const total = files.reduce((n,file)=>n+file.size,0);
      let sent = 0;
      for (const file of files) {
        const progress = (n: number)=>setBusy('자료 업로드 중 '+Math.round(100*(sent+n)/total)+'%');
        progress(0);
        const item = uploadCache.get(file) ?? await upload(file,progress);
        uploadCache.set(file,item);
        attachments.push(item);
        sent += file.size;
      }
      uploading=false;
      setBusy('문의 보내는 중');
      const response = await fetch('/api/contact',{
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({...Object.fromEntries(data),attachments}),
      });
      if (!response.ok) throw new Error('contact');
      form.reset();
      setFiles([]);
      setSuccess(true);
    } catch {
      setError(uploading?'파일 업로드에 실패했습니다. 다시 시도하거나 자료를 이메일로 보내주세요.':
        '전송하지 못했습니다. 작성하신 내용은 그대로 남아 있습니다. 다시 시도하거나 이메일로 문의해 주세요.');
    } finally { setBusy(''); }
  }
  function props(key:string) {
    return {id:'contact-'+key, name:key, required:true, 'aria-invalid':invalid===key,
      'aria-describedby':invalid===key?'contact-error':undefined};
  }
  return <section className={'ib-fields'+(showHeading?' ib-fields-standalone':'')} id={showHeading?'contact':'contact-fields'} aria-label="프로젝트 문의 양식">
    {showHeading && <div><h2>{content.title}</h2><p>{content.subtitle}</p></div>}
    <form onSubmit={submit} noValidate onChange={e=>{if (!(e.target instanceof HTMLInputElement && e.target.type==='file')) clearFeedback();}} aria-busy={!!busy}>
      <fieldset disabled={!!busy}>
        <label className="ib-message">문의 내용
          <textarea {...props('message')} rows={3} placeholder="지금 고민하는 일이나 함께 정리하고 싶은 과제를 적어 주세요."/>
        </label>
        {inputs.map(([key,label,autoComplete,placeholder])=>
          <label key={key}>{label}
            <input {...props(key)} type={key==='phone'?'tel':'text'} autoComplete={autoComplete} placeholder={placeholder}/>
          </label>)}
        <label className="ib-select">문의 분야
          <select {...props('field')} defaultValue="">
            <option value="" disabled>분야를 선택해 주세요</option>
            {fields.map(field=><option key={field}>{field}</option>)}
          </select>
          <ChevronDown aria-hidden="true" size={18}/>
        </label>
        <div className="ib-files">
          <div>
            <label><Paperclip size={18}/>자료 첨부
              <input type="file" id="contact-file-0" multiple className="sr-only" disabled={files.length===3}
                onChange={e=>{attach(Array.from(e.target.files??[]));e.target.value='';}} />
            </label>
            <small>선택 · 최대 3개 · 총 1GB</small>
          </div>
          {files.map((file,i)=><button type="button" key={i} aria-label={file.name+' 삭제'}
            onClick={()=>{setFiles(files.filter((_,j)=>j!==i));clearFeedback();}}><span>{file.name}</span><X size={16}/></button>)}
        </div>
        {error && <p className="ib-error" id="contact-error" role="alert">{error}</p>}
        <button className="ib-submit" type="submit" disabled={!!busy||success}>
          {busy?<>{busy}<LoaderCircle className="animate-spin"/></>:success?<>문의가 접수되었습니다<Check/></>:<>{content.buttonText}<ArrowUpRight/></>}
        </button>
        <div className="ib-status" role="status">{success?'남겨주신 연락처로 답변드리겠습니다.':busy}</div>
      </fieldset>
    </form>
    {showHeading && <a href="mailto:insightbuild@daum.net">insightbuild@daum.net</a>}
    <noscript><style>{'.ib-fields form{display:none}'}</style></noscript>
  </section>;
}
