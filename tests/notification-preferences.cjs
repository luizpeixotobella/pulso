// Exercises real component handlers with controlled React/browser/HTTP shims (not E2E).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

async function test(file) {
  let index = 0, tree, initial, permissionRequests = 0, failPatch = false;
  const hooks = [], writes = [];
  const react = {
    useState(value) { const i = index++; if (!(i in hooks)) hooks[i] = value; return [hooks[i], v => { hooks[i] = typeof v === 'function' ? v(hooks[i]) : v; }]; },
    useRef(value) { const i = index++; return hooks[i] ?? (hooks[i] = {current:value}); },
    useCallback(fn) { index++; return fn; },
    useEffect(fn) { const i = index++; if (!(i in hooks)) { hooks[i] = true; fn(); } },
  };
  const jsx = (type, props) => ({ type, props: props || {} });
  const Notification = { permission:'granted', requestPermission: async () => { permissionRequests++; return 'granted'; } };
  const window = { Notification, setTimeout(fn) { initial = fn; return 1; }, setInterval() { return 2; }, clearTimeout(){}, clearInterval(){} };
  const fetch = async (_url, opts) => {
    if (!opts || opts.method !== 'PATCH') return {ok:true,json:async()=>({notifications:[{id:'old',title:'old',body:'',href:'/',read_at:null,created_at:'2026-01-01',agent_id:null}],preferences:{in_app_enabled:true,browser_enabled:true,email_enabled:false,email_frequency:'off'}})};
    writes.push(JSON.parse(opts.body)); return {ok: !failPatch};
  };
  const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
  const context={exports:{}, window, Notification, fetch, require(name){if(name==='react') return react;if(name==='react/jsx-runtime') return {jsx,jsxs:jsx};if(name==='next/link') return {__esModule:true,default:'link'};throw Error(name)}};
  vm.runInNewContext(code,context,{filename:file});
  function render(){index=0;tree=context.exports.default();return tree;}
  function find(node,predicate){if(!node || typeof node!=='object')return; if(predicate(node))return node;const children=node.props?.children;for(const c of Array.isArray(children)?children:[children]){const found=find(c,predicate);if(found)return found;}}
  function button(text){return find(tree,n=>n.type==='button' && String(n.props.children).includes(text));}
  render(); initial(); await new Promise(r=>setImmediate(r)); render();
  find(tree,n=>n.type==='button' && n.props['aria-expanded']===false).props.onClick(); render();
  await button('Desativar notificações').props.onClick(); render();
  assert.equal(writes.at(-1).preferences.browserEnabled,false); assert.equal(permissionRequests,0);
  await button('Permitir notificações').props.onClick(); render();
  assert.equal(writes.at(-1).preferences.browserEnabled,true); assert.equal(permissionRequests,1);
  failPatch=true; await button('Desativar notificações').props.onClick(); render();
  assert.ok(button('Desativar notificações'), 'failed save must not change preference');
  assert.ok(find(tree,n=>n.props?.role==='status'), 'failed save must show error');
  await button('Marcar lidas').props.onClick(); render();
  assert.equal(hooks[1][0].read_at,null, 'failed mark-read must not mark locally');
  console.log('PASS',file,': disable/enable, permission, failed save and failed mark-read');
}
(async()=>{for(const f of process.argv.slice(2))await test(f);if(process.argv.length<3)throw Error('component paths required')})().catch(e=>{console.error(e);process.exitCode=1});
