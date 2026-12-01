'use strict';
(function(root){
  const MIN=60000;
  function pad(n){return String(n).padStart(2,'0')}
  function addDays(date, n){const [y,m,d]=date.split('-').map(Number);const x=new Date(Date.UTC(y,m-1,d+n));return `${x.getUTCFullYear()}-${pad(x.getUTCMonth()+1)}-${pad(x.getUTCDate())}`;}
  function weekday(date){const [y,m,d]=date.split('-').map(Number);return new Date(Date.UTC(y,m-1,d)).getUTCDay();}
  function toMinutes(t){if(!/^\d{2}:\d{2}$/.test(t||''))return NaN;const [h,m]=t.split(':').map(Number);return h<24&&m<60?h*60+m:NaN;}
  function isoMonth(date){return date.slice(0,7)}
  function periodKey(date,cutoff){if(Number(cutoff)===31)return isoMonth(date);const day=Number(date.slice(8)),c=Math.max(1,Math.min(28,Number(cutoff)||31));const ref=day<=c?date:addDays(date,32-day);return ref.slice(0,7)}
  function periodRange(key,cutoff){if(Number(cutoff)===31){const start=key+'-01';return {start,end:addDays(key+'-01',new Date(Date.UTC(Number(key.slice(0,4)),Number(key.slice(5,7)),0)).getUTCDate()-1)}}
    const c=Math.max(1,Math.min(28,Number(cutoff)||15));const end=key+'-'+pad(c);const prev=addDays(key+'-01',-1).slice(0,7);return {start:addDays(prev+'-'+pad(c),1),end}; }
  function weekKey(date){const day=weekday(date);return addDays(date,-((day+6)%7));}
  function clockVal(record){let s=toMinutes(record.start),e=toMinutes(record.end);if(!Number.isFinite(s)||!Number.isFinite(e)||s===e)throw Error('Giờ vào/ra không hợp lệ (không hỗ trợ ca đủ 24 giờ).');if(e<s)e+=1440;return {s,e};}
  function breaks(record,s,e){if(record.breakMode==='range'){
    const bs0=toMinutes(record.breakStart),be0=toMinutes(record.breakEnd);if(!Number.isFinite(bs0)||!Number.isFinite(be0)||bs0===be0)throw Error('Thời gian bắt đầu/kết thúc nghỉ chưa đúng.');
    for(const shift of [0,1440]){const bs=bs0+shift,be=be0+shift+(be0<=bs0?1440:0);if(s<=bs&&be<=e)return [bs,be];}
    throw Error('Giờ nghỉ phải nằm trong ca làm.');
  }
  const b=Number(record.breakMinutes||0);if(!Number.isInteger(b)||b<0||b>=e-s)throw Error('Số phút nghỉ phải nhỏ hơn tổng thời gian ca.');
  const bs=s+Math.floor(((e-s)-b)/2);return [bs,bs+b];
  }
  function intervals(record){const {s,e}=clockVal(record);const [bs,be]=breaks(record,s,e);return {start:s,end:e,breakMinutes:be-bs,segments:[[s,bs],[be,e]].filter(([a,b])=>b>a)};}
  function validate(record,others=[]){if(!/^\d{4}-\d{2}-\d{2}$/.test(record.date||''))throw Error('Chọn ngày làm việc.'); const info=intervals(record);if(info.end-info.start>1440)throw Error('Mỗi ca tối đa 24 giờ.');
    const index=(date)=>{const [y,m,d]=date.split('-').map(Number);return Date.UTC(y,m-1,d)/60000;};
    const a=index(record.date)+info.start,b=index(record.date)+info.end;
    for(const o of others){if(o.id===record.id)continue;let v;try{v=intervals(o)}catch{continue;}const c=index(o.date)+v.start,d=index(o.date)+v.end;if(a<d&&c<b)throw Error('Ca này đang bị trùng giờ với một ca đã lưu.');}
    if(!Number.isFinite(Number(record.allowance||0))||Number(record.allowance||0)<0)throw Error('Tiền phụ cấp phải từ 0¥ trở lên.');return info;
  }
  function compute(records, settings){const base=Math.max(0,Number(settings.base)||0),ot=Math.max(0,Number(settings.overtime)||0),nightPct=Math.max(0,Number(settings.nightPct)||0)/100,holidayPct=Math.max(0,Number(settings.holidayPct)||0)/100;
    const byDay={},byWeek={},byPeriodOT={},results={};
    const sorted=[...records].sort((a,b)=>a.date.localeCompare(b.date)||toMinutes(a.start)-toMinutes(b.start)||String(a.id).localeCompare(String(b.id)));
    sorted.forEach(r=>{let info;try{info=intervals(r)}catch{return;}
      const day=r.date,week=weekKey(day),period=periodKey(day,settings.cutoff||31),holiday=!!r.holiday;
      let regular=0,overtime=0,night=0,nightOT=0,holidayMin=0,lateOT=0;
      byDay[day]=byDay[day]||0;byWeek[week]=byWeek[week]||0;byPeriodOT[period]=byPeriodOT[period]||0;
      for(const [a,b] of info.segments){for(let t=a;t<b;t++){
        const m=t%1440,late=m>=1320||m<300;
        if(holiday){holidayMin++;}
        else if(byDay[day]>=480||byWeek[week]>=2400){overtime++;byPeriodOT[period]++;if(settings.over60&&byPeriodOT[period]>3600)lateOT++;}
        else{regular++;byWeek[week]++;}
        if(!holiday)byDay[day]++;
        if(late){night++;if(!holiday&&(byDay[day]>480||byWeek[week]>=2400))nightOT++;}
      }}
      const work=regular+overtime+holidayMin;
      const allowance=Number(r.allowance||0);
      const wages=regular*base/60+overtime*ot/60+holidayMin*base*holidayPct/60+night*base*nightPct/60+lateOT*base*.25/60+allowance;
      results[r.id]={...r,minutes:work,regular,overtime,night,nightOT,holidayMin,lateOT,allowance,wages,breakMinutes:info.breakMinutes,approxNight:r.breakMode!=='range'&&info.breakMinutes>0&& ((info.start<1320&&info.end>1320)||(info.end>1440))};
    });return results;
  }
  function summarize(results, key, cutoff){const rows=Object.values(results).filter(r=>periodKey(r.date,cutoff)===key); const sum={rows,minutes:0,regular:0,overtime:0,night:0,nightOT:0,holidayMin:0,lateOT:0,allowance:0,wages:0,workdays:new Set(),approxNight:false};for(const r of rows){['minutes','regular','overtime','night','nightOT','holidayMin','lateOT','allowance','wages'].forEach(k=>sum[k]+=r[k]||0);sum.workdays.add(r.date);if(r.approxNight)sum.approxNight=true;}sum.days=sum.workdays.size;return sum;}
  function minutesText(m){return Math.floor(m/60)+'h '+pad(m%60)+'p'}
  root.PayEngine={addDays,weekday,toMinutes,isoMonth,periodKey,periodRange,weekKey,intervals,validate,compute,summarize,minutesText};
  if(typeof module!=='undefined'&&module.exports)module.exports=root.PayEngine;
})(typeof window==='undefined'?globalThis:window);
