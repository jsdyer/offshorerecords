import {breakdown,change,limits} from './model.mjs';

const get = id => document.getElementById(id);
const number = n => n.toLocaleString('en-CA');
const pct = n => n == null ? 'Unavailable' : n > 0 && n < .0005 ? '<0.1%' : (100*n).toFixed(1)+'%';
function node(tag, text, cls) {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function link(url, title) {
  const a = node('a',title);
  a.href = url;
  return a;
}
function pair(ids, options, defaults) {
  const query = new URLSearchParams(location.search);
  ids.forEach((id,i) => {
    const field = get(id);
    field.replaceChildren(...options.map(([key,name]) => new Option(name,key)));
    field.value = query.get(id) || defaults[i];
    if (!field.value) field.selectedIndex = Math.min(i,options.length-1);
  });
}
function shareLink(ids, hash) {
  const url = new URL(location.pathname,location.origin);
  for (const id of ids) url.searchParams.set(id,get(id).value);
  url.hash = hash;
  get(hash+'-share').href = url.href;
  get(hash+'-share').hidden = false;
}
function updateLocation(id) {
  const url = new URL(location.href);
  const chart = new URL(get(id+'-share').href);
  chart.searchParams.forEach((value,key) => url.searchParams.set(key,value));
  url.hash = chart.hash;
  history.replaceState(null,'',url);
}
function bar(name, value, text, scale, index) {
  const row = node('div',null,'plot-line');
  const track = node('span',null,'plot-track');
  track.setAttribute('aria-hidden','true');
  const zero = scale.position(0);
  track.style.setProperty('--zero',zero+'%');
  if (Number.isFinite(value)) {
    const end = scale.position(value);
    const fill = node('span',null,index ? 'rust' : 'blue');
    fill.style.left = Math.min(zero,end)+'%';
    fill.style.width = Math.abs(zero-end)+'%';
    track.append(fill);
  }
  row.append(node('span',name),track,node('strong',text));
  return row;
}

export function compareFiles(data) {
  const ids = ['first','second','unit','limit'];
  pair(ids.slice(0,2),data.investigations.map(i => [i.id,i.name]),['panama-papers','paradise-papers']);
  const params = new URLSearchParams(location.search);
  for (const id of ids.slice(2)) if ([...get(id).options].some(o => o.value===params.get(id))) get(id).value=params.get(id);
  function render() {
    const files = [...new Set(ids.slice(0,2).map(id => get(id).value))].map(id => breakdown(data,id));
    const metric = get('unit').value;
    const keys = new Set(files.flatMap(f => f.rows.filter(r => r.code && r.count).slice(0,Number(get('limit').value)||Infinity).map(r => r.code)));
    keys.add('');
    const scale = limits(metric==='share' ? [1] : files.flatMap(f => f.rows.map(r => r.count)));
    const result = get('file-bars');
    get('file-coverage').textContent = files.map(f => f.investigation.name+' · '+f.investigation.coverage).join(' ');
    const summary = get('file-reading');
    summary.replaceChildren();
    for (const f of files) {
      const top = f.rows.find(r => r.code && r.count);
      const p = node('p');
      p.append(link('./investigations/'+f.investigation.id+'/',f.investigation.name),
        top ? ' · '+top.name+' leads with '+number(top.count)+' of '+number(f.total)+' records ('+pct(top.share)+').' : ' · No assigned records.');
      summary.append(p);
    }
    result.replaceChildren();
    for (const key of keys) {
      const group = node('div',null,'plot-group');
      const rows = files.map(f => f.rows.find(r => r.code===key));
      group.append(key ? link('./incorporation/'+key+'/',rows[0].name) : node('strong',rows[0].name));
      rows.forEach((r,i) => group.append(bar(files[i].investigation.name,r[metric],
        metric==='share' ? pct(r.share) : number(r.count),scale,i)));
      result.append(group);
    }
    get('file-scale').textContent = (metric==='share' ? '0–100% of all entity records in each file' :
      '0–'+number(scale.max)+' entity records')+' · ICIJ export '+data.source_edition+'. Unassigned records stay in the total.';
    shareLink(ids,'patterns');
  }
  ids.forEach(id => get(id).addEventListener('change',() => {
    render();
    updateLocation('patterns');
  }));
  render();
  get('file-controls').hidden = false;
}

export function comparePositions(data) {
  const ids = ['from','with'];
  const items = Object.entries(data.countries).map(([code,r]) => [code,r.label]).sort((a,b)=>a[1].localeCompare(b[1]));
  pair(ids,items,['BRB','NLD']);
  const years = [...data.years].sort((a,b)=>a-b);
  function render() {
    const selection = [...new Set(ids.map(id => get(id).value))];
    const scale = limits(selection.flatMap(code => years.map(y => data.countries[code].values[y]?.amount)));
    const summary = get('position-reading');
    summary.replaceChildren();
    for (const code of selection) {
      const series = data.countries[code];
      const delta = change(series,years);
      const text = delta == null ? 'An endpoint is unavailable.' : !delta ? 'The endpoints were equal.' :
        'The position '+(delta>0 ? 'rose' : 'fell')+' by $'+number(Math.abs(delta))+' million.';
      const p = node('p');
      p.append(link('./places/'+code.toLowerCase()+'/',series.label),' · '+text+' Series '+series.vector+'.');
      const partner = data.partners?.[code];
      if (partner) p.append(' ',link('https://coolcode.ca/exportneighbours/?province='+partner.province+'&product=all&destination='+partner.destination+'#history',
        'Explore '+partner.province+' goods exports to '+series.label+' →'));
      summary.append(p);
    }
    get('position-scale').textContent = years[0]+'–'+years.at(-1)+' · Year-end book value in CAD millions. Scale '+number(scale.min)+' to '+number(scale.max)+'. The vertical tick marks zero. Statistics Canada checked '+data.checked_at+'.';
    get('position-bars').replaceChildren(...years.map(y => {
      const group = node('div',null,'plot-group');
      group.append(node('strong',y));
      selection.forEach((code,i) => {
        const series = data.countries[code], value = series.values[y];
        const label = Number.isFinite(value?.amount) ? number(value.amount)+(value.status ? ' ('+value.status+')' : '') :
          value?.status==='x' ? 'Suppressed' : 'Unavailable';
        group.append(bar(series.label,value?.amount,label,scale,i));
      });
      return group;
    }));
    shareLink(ids,'positions');
  }
  ids.forEach(id => get(id).addEventListener('change',() => {
    render();
    updateLocation('positions');
  }));
  render();
  get('position-controls').hidden = false;
}
