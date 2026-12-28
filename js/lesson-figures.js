// Both drawings are local, independent illustrations. A scene switch only
// changes the SVG and its text alternative. The static guide works without JS.
(() => {
  for (const root of document.querySelectorAll('figure.lesson-figure')) {
    if (!root.classList.contains('is-ready')) mount(root)
  }

  function mount(root) {
    const prefix = root.dataset.prefix
    const get = selector => root.querySelector(selector)
    const svg = get('.lesson-art'), canvas = get('#' + prefix + '-drawing')
    const desc = get('desc'), note = get('.lesson-key'), more = get('details')
    const select = get('select'), text = get('.lesson-explain')
    const buttons = Array.from(root.querySelectorAll('button[data-scene]'))
    const ink = tone => 'var(--' + tone + ')'
    let state = buttons[0].dataset.scene
    let lastWidth = 0, lastScale = 0

    function shape(tag,attrs,content){
      const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
      for(const [a,v] of Object.entries(attrs)) node.setAttribute(a,v);
      if(content!==undefined)node.textContent=content;
      canvas.appendChild(node);return node;
    }
    function label(x,y,str,tone='ink',size=14,align='middle',weight=400){
      return shape('text',{x,y,fill:ink(tone),'font-size':size,'font-weight':weight,'text-anchor':align},str);
    }
    function drawObj(name,x,y,scale=1){
      return shape('use',{href:'#'+prefix+'-'+name,transform:'translate('+x+' '+y+') scale('+scale+')'});
    }
    function line(d,tone='dns',dash=false,wt=1.6){
      return shape('path',{d,fill:'none',stroke:ink(tone),'stroke-width':wt,'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':dash?'4 5':'none'});
    }
    function head(x,y,angle,c='dns',s=6){
      let p=line('M-'+s+' -'+s*.66+' L0 0 L-'+s+' '+s*.66,c,false,1.65);
      p.setAttribute('transform','translate('+x+' '+y+') rotate('+angle+')');
    }
    function arrow(x0,y0,x1,y1,c='dns',both=false,dash=false){
      const ang=Math.atan2(y1-y0,x1-x0)*180/Math.PI;
      line('M'+x0+' '+y0+'L'+x1+' '+y1,c,dash);
      head(x1,y1,ang,c);if(both)head(x0,y0,ang+180,c)
    }
    function stop(x,y){
      shape('circle',{cx:x,cy:y,r:11,fill:ink('paper'),stroke:ink('bad'),'stroke-width':1.5});
      line('M'+(x-4)+' '+(y-4)+'l8 8m-8 0l8 -8','bad',false,2)
    }
    function key(items){
      note.replaceChildren();
      for(const [c,t] of items){const span=document.createElement('span');span.style.setProperty('--k',ink(c));span.textContent=t;note.appendChild(span)}
    }
    function row(x,y,title,sub,c='ink'){
      label(x,y,title,c,15,'middle',500);label(x,y+20,sub,'dim',12.5)
    }
    function duplex(x1,x2,y,top,lower,tone='dns',back='dns'){
      const mid=(x1+x2)/2;
      arrow(x1,y-5,x2,y-5,tone);arrow(x2,y+6,x1,y+6,back);
      label(mid,y-16,top,tone,12);label(mid,y+27,lower,back,12);
    }

    function drawRoute(w) {
      const mode=state, narrow=w<544;
      const demo=mode==='test', after=mode==='next', fail=mode==='fault', log=mode==='journal';
      const owner=after?'Cloudflare':'Spaceship';
      const pair=after||demo?['chan.ns.cloudflare.com','charles.ns.cloudflare.com']:['launch1.spaceship.net','launch2.spaceship.net'];
      const center=w/2;
      let h;
      more.hidden=log||fail;
      if(demo){
        key([['leaf','预检未发现错误'],['dns','2 项警告 · 同一自治系统、未签名']]);
      }else if(fail){
        key([['bad','旧 DS 的 TTL 为 2 小时'],['leaf','18:57 复查 · 两家均未查到旧 DS']]);
      }else if(log){
        key([['dns','两种访问权限'],['web','由工作站主动建立隧道']]);
      }else{
        key([['dns','DNS 查地址 · 假设没有缓存'],['web','HTTPS 取网页 · 直连 GitHub Pages']]);
      }
      if(!narrow){
        const a=Math.round(w*.143),b=w-a,m=center,y=96;
        const s=Math.min(1,(w*.357-85)/124),gap=Math.round(s*51+12);
        const short=w<630;
        if(log){
          h=400;
          label(m,21,'手账访问方案 · 尚未部署','dim',13);
          const lane=(yy,art,titles,subs,lbl1,lbl2)=>{
            [a,m,b].forEach((x,i)=>{drawObj(art[i],x,yy,s);row(x,yy+61,titles[i],subs[i])});
            duplex(a+gap,m-gap,yy,'HTTPS',lbl1,'dns','dns');
            duplex(m+gap,b-gap,yy,'Tunnel',lbl2,'web','web');
          };
          lane(89,['phone','gate','server'],['本人设备','Cloudflare Access','工作站手账'],['手机或电脑','核验本人身份','登录后可管理全部'],'身份验证','手账内容');
          line('M10 198H'+(w-10),'rule',true,1);
          lane(268,['browser','link','report'],['收到链接的人','单篇分享入口','工作站后端'],['打开指定链接','与管理入口分开','校验范围和撤销状态'],'只读链接','仅一篇报告');
          label(m,381,'分享范围不含私人复盘和报告目录','dim',12.5);
        }else{
          const bottomY=demo?277:279;
          h=demo?384:379;
          row(a,21,'.si 注册局',fail?'曾发布旧 DS':'登记由谁管理');
          row(m,21,'DNS 解析器',fail?'仍缓存着旧 DS':'替浏览器查询',fail?'bad':'ink');
          row(b,21,owner,fail?'已停止签名':'权威 DNS · 6 条记录',after?'dns':'ink');
          drawObj('record',a,y,s);drawObj('resolver',m,y,s);drawObj('server',b,y,s);
          if(fail){
            arrow(a+gap,y,m-gap,y,'bad',false,true);
            label((a+m)/2,y-12,'② 旧 DS','bad',12);
            label((a+m)/2,y+21,'尚未过期','bad',12);
          }else{
            duplex(m-gap,a+gap,y,demo?'谁负责？':'② 谁负责？','返回 NS');
          }
          duplex(m+gap,b-gap,y,demo?'查询地址':'③ 查地址',fail?'缺少签名':'4 条 A 记录','dns',fail?'bad':'dns');
          if(demo){
            label(m,162,'预检时的委派 · 仍由 Spaceship 解析','dim',13);
            line('M8 183H'+(w-8),'rule',true,1);
            label(m,208,'模拟委派 · 直接指定新服务器','dns',14,'middle',500);
            drawObj('check',a,bottomY,s);drawObj('server',b,bottomY,s);
            duplex(a+gap,b-gap,bottomY,'IPv4 和 IPv6 查询','两台均有权威应答','web','web');
            row(a,342,'Zonemaster','注册局预检工具');
            label(b,342,'Cloudflare','web',15,'middle',500);
            pair.forEach((v,i)=>label(m,339+i*18,v,'dim',12.5));
            label(b,362,'待接管','dim',12.5);
          }else{
            const turn=178, lower=205, begin=bottomY-42*s-10, end=y+40*s+10;
            const bx=a-9,ex=m-9,ret=fail?'bad':'dns';
            line('M'+bx+' '+begin+'V'+(turn+12)+'q0 -12 12 -12H'+(ex-12)+'q12 0 12 -12V'+end);
            head(ex,end,-90);
            line('M'+(m+9)+' '+end+'V'+(lower-12)+'q0 12 -12 12H'+(a+21)+'q-12 0 -12 12V'+begin,ret);
            head(a+9,begin,90,ret);
            label((a+m)/2,turn-8,'① 查询网站 IP','dns',12.5);
            label((a+m)/2,lower+19,fail?'④ SERVFAIL · 验证失败':'④ 返回 IP 地址',ret,12.5);
            let nx=(m+b)/2+8;
            label(nx,167,fail?'12 月 26 日 · 15:57':(after?'切换后的 NS':'切换前的 NS'),fail?'bad':'dim',12.5);
            if(!fail){
              pair.forEach((v,i)=>label(nx,189+i*19,v,after?'dns':'ink',short?12:13));
            }else{
              label(nx,189,'解析器要求验签','ink',13);
              label(nx,209,'应答里已没有签名','bad',13);
            }
            drawObj('browser',a,bottomY,s);drawObj('page',b,bottomY,s);
            if(fail){
              line('M'+(a+gap)+' '+bottomY+'H'+(b-gap),'edge',true);stop(m,bottomY);
              label(m,bottomY-19,'没有发出 HTTPS 请求','bad',13);
            }else{
              duplex(a+gap,b-gap,bottomY,'⑤ HTTPS 请求','返回首页内容','web','web');
            }
            row(a,343,'访客浏览器','suancheng.si');
            row(b,343,'GitHub Pages','公开主页');
            label(m,345,fail?'部分访客打不开':(after?'切换后 · 新委派':'切换前 · 旧委派'),fail?'bad':'dim',12.5);
          }
        }
      }else{
        const x=49,tx=95;
        function item(art,cx,cy,txt,heading,lines,c='ink'){
          drawObj(art,cx,cy,.63);
          const top=cy+5-10*lines.length;
          label(txt,top,heading,c,14.5,'start',500);
          lines.forEach((v,i)=>label(txt,top+20*(i+1),v,'dim',12.25,'start'));
        }
        if(log){
          h=520;
          label(12,19,'未来方案 · 尚未部署','dim',13,'start');
          const mobileLane=(yy,art,titles,subs)=>{
            [0,1,2].forEach(i=>item(art[i],x,yy+82*i,tx,titles[i],[subs[i]]));
            arrow(x,yy+30,x,yy+51,'dns',true);
            arrow(x,yy+112,x,yy+133,'web',true);
          };
          mobileLane(62,['phone','gate','server'],['本人手机或电脑','Cloudflare Access','工作站手账'],['访问私人入口','核验本人身份','经隧道登录和管理']);
          line('M10 272H'+(w-10),'rule',true,1);
          mobileLane(313,['browser','link','report'],['收到链接的人','单篇分享入口','工作站后端'],['打开指定链接','经隧道校验分享权限','只返回这一篇报告']);
        }else if(demo){
          h=408;
          label(10,18,'预检时的委派 · 正常查地址','dim',13,'start');
          item('record',x,63,tx,'.si 注册局',['登记的服务商']);
          arrow(x,94,x,115);
          item('server',x,148,tx,'Spaceship',['现有 6 条记录']);
          line('M10 192H'+(w-10),'rule',true,1);
          label(10,218,'模拟委派 · 直接指定新服务器','dns',13,'start');
          item('check',x,264,tx,'Zonemaster',['指定新 NS 进行预检']);
          arrow(x,296,x,325,'web',true);
          item('server',x,358,tx,'Cloudflare',pair.concat(['两台均有权威应答']),'web');
        }else{
          h=446;
          const subx=71,st=124;
          item('browser',x,40,tx,'① 浏览器查询 IP',['suancheng.si']);
          item('resolver',x,137,tx,'DNS 解析器',fail?['旧 DS 未过期','④ 验证失败 · SERVFAIL']:['代浏览器查询 ② 和 ③','④ 把 IP 返回给浏览器'],fail?'bad':'ink');
          arrow(x-6,72,x-6,106);arrow(x+6,106,x+6,72,fail?'bad':'dns');
          line('M'+(x-18)+' 164V307q0 8 8 8H'+(subx-31),'dns');
          line('M'+(x-18)+' 220H'+(subx-31),'dns');
          head(subx-31,315,0,'dns',5);head(subx-31,220,0,'dns',5);
          item('record',subx+7,220,st,'② .si 注册局',[fail?'旧 DS 留在解析器缓存':'返回域名服务器名称']);
          item('server',subx+7,315,st,'③ '+owner,fail?['签名已撤下','无法通过验证']:[...pair,'返回 4 个 IPv4 地址'],fail?'bad':after?'dns':'ink');
          line('M'+(x-30)+' 40H15Q6 40 6 49V391Q6 400 14 400H'+(x-29),fail?'edge':'web',fail);
          if(fail)stop(11,259);else head(x-29,400,0,'web');
          item('page',x,400,tx,'GitHub Pages',fail?['未发出 HTTPS 请求']:['⑤ HTTPS 获取主页',after?'切换后 · 新委派':'切换前 · 旧委派'],fail?'bad':'web');
        }
      }
      return h;
    }

    const scenes={
      now:{
        topic:'2026 年 12 月 26 日 22:14 · 实测快照',
        caption:[['dns','上级委派的 TTL 为 2 小时'],['web','网页仍由 GitHub Pages 提供']],
      },
      sign:{
        topic:'步骤演示 · 旧委派缓存期过后',
        data:[['cloud','Cloudflare','启用 DNSSEC'],['server','两台新权威服务器','对照公钥与签名'],['record','.si 上级区','尚未登记 DS']],
        edges:[['开始签名','DNSKEY + RRSIG'],['等待核验','暂不提交 DS']],
        result:'签名已准备，信任链尚未接通',
        caption:[['dns','核对 chan 和 charles 的签名'],['web','仍需由上级区域认证']],
      },
      post:{
        topic:'步骤演示 · 只登记新的 DS',
        data:[['cloud','Cloudflare','生成新 DS'],['record','Spaceship','域名注册商'],['record','.si 上级区','发布 DS 记录']],
        edges:[['复制新 DS','核对全部字段'],['注册商提交','等待上级发布']],
        result:'DS 用来识别新公钥，不能沿用旧值',
        caption:[['dns','DS 含公钥摘要等信息'],['web','“无 DS”的结果也可能被缓存']],
      },
      ok:{
        topic:'成功演示 · 解析器已看到新 DS',
        data:[['record','.si 上级区','新 DS 已发布'],['resolver','验证型解析器','公钥和签名均通过'],['server','Cloudflare','新权威服务器']],
        edges:[['新 DS','公钥摘要'],['新公钥','签名和记录']],
        result:'验签通过 · 返回可信地址',
        caption:[['leaf','本例的 A 查询可见 AD 标记'],['web','HTTPS 另外验证网站身份']],
      },
      fault:{
        topic:'风险演示 · 在旧 NS 缓存过期前登记 DS',
        data:[['record','.si 上级区','已要求新签名'],['resolver','部分解析器','还在问旧服务器'],['server','Spaceship','旧服务器未签名']],
        edges:[['新 DS','要求验签'],['旧应答','缺少签名']],
        result:'验证失败 · SERVFAIL',
        caption:[['bad','仅影响遇到这组数据的解析器'],['web','网页服务器可能仍然正常']],
      }
    };
    function drawSignatures(w) {
      const cfg=scenes[state], snapshot=state==='now',ok=state==='ok',fail=state==='fault',sign=state==='sign',post=state==='post';
      const resultTone=fail?'bad':ok?'leaf':'dns';
      const m=w/2, narrow=w<544;
      let h=0;
      key(cfg.caption);
      label(m,20,cfg.topic,fail?'bad':'dim',narrow?12:13);
      const smallNode=(icon,cy,name,sub,c='ink')=>{
        drawObj(icon,51,cy,.64);
        label(103,cy-4,name,c,14,'start',500);
        label(103,cy+16,sub,'dim',12,'start')
      };
      function badge(x,y,art,s=.7){drawObj(art,x,y,s)}
      if(snapshot){
        if(!narrow){
          h=388;
          const left=w*.15,right=w-left,sc=Math.min(1,w/692),gap=51*sc+12;
          function lane(y,title,sub,owner,ownerSub,route,c){
            drawObj('resolver',left,y,sc);drawObj('server',m,y,sc);drawObj('page',right,y,sc);
            duplex(left+gap,m-gap,y,route,'返回 IP',c,c);
            line('M'+(m+gap)+' '+y+'H'+(right-gap),'web',true);
            label((m+right)/2,y-10,'地址指向','web',12);
            row(left,y+60,title,sub);row(m,y+60,owner,ownerSub,c);
            row(right,y+60,'GitHub Pages','同一个首页');
          }
          lane(82,'保留旧缓存','部分 Google 节点','Spaceship','原来的权威 DNS','旧 NS','dim');
          line('M10 185H'+(w-10),'rule',true,1);
          lane(249,'已拿到新委派','Quad9、AdGuard','Cloudflare','新的权威 DNS','新 NS','dns');
          label(m,366,'两边的 6 条记录一致 · 浏览器拿到地址后直连 GitHub Pages','dim',13);
        }else{
          h=452;
          smallNode('resolver',70,'保留旧缓存','部分 Google 节点');
          arrow(51,101,51,127,'dim');label(103,120,'旧 NS','dim',12,'start');
          smallNode('server',158,'Spaceship','原来的权威 DNS');
          line('M10 200H'+(w-10),'rule',true,1);
          smallNode('resolver',245,'已拿到新委派','Quad9、AdGuard');
          arrow(51,276,51,302);label(103,294,'新 NS','dns',12,'start');
          smallNode('server',333,'Cloudflare','新的权威 DNS','dns');
          smallNode('page',413,'同一份公开主页','两边都指向 GitHub Pages','web');
          line('M17 158H10V413H17M10 333H17','web',true);
        }
      }else if(!narrow){
        h=375;
        const a=w*.145,b=w-a,y=98,sc=Math.min(1,w/693),gap=sc*51+12;
        const flow=sign||post;
        [a,m,b].forEach((x,i)=>{
          let [icon,t,sub]=cfg.data[i];
          drawObj(icon,x,y,sc);
          row(x,164,t,sub,i===1?resultTone:'ink');
        });
        if(sign||post)badge(m+32*sc,y+19*sc,'seal',.70*sc);
        if(post||ok||fail)badge((post?b:a)+33*sc,y+18*sc,'seal',.68*sc);
        if(ok)badge(b+30*sc,y+19*sc,'seal',.7*sc);
        if(fail)stop(b+31*sc,y+19*sc);
        const link=(l,r,edge,c,dashed=false)=>{
          arrow(l,y,r,y,c,false,dashed);
          label((l+r)/2,y-13,edge[0],c,12.5);
          label((l+r)/2,y+22,edge[1],c,11.8)
        };
        link(a+gap,m-gap,cfg.edges[0],'dns');
        link(flow?m+gap:b-gap,flow?b-gap:m+gap,cfg.edges[1],fail?'bad':sign?'dim':'dns',fail||sign);
        line('M12 208H'+(w-12),'rule',false,1);
        if(flow){
          const xx=m-109;
          drawObj(post?'record':'server',xx,282,.87);
          badge(xx+24,298,'seal',.67);
          label(m-38,266,sign?'两台都要检查':'DS 的四个字段','ink',15,'start',500);
          label(m-38,289,sign?'chan.ns.cloudflare.com':'密钥标签、算法','dim',13,'start');
          label(m-38,309,sign?'charles.ns.cloudflare.com':'摘要类型、摘要值','dim',13,'start');
        }else{
          const y2=283;
          drawObj('browser',a,y2,sc);drawObj('page',b,y2,sc);
          if(fail){line('M'+(a+gap)+' '+y2+'H'+(b-gap),'edge',true);stop(m,y2)}
          else{arrow(a+gap,y2,b-gap,y2,'web',true);drawObj('shield',m,y2,.68)}
          label(m,238,fail?'没有可用的地址':'浏览器拿到 IP',resultTone,13);
          label(m,325,fail?'还没发起 HTTPS 请求':'通过 HTTPS 取回网页',fail?'bad':'web',13);
          label(a,348,'浏览器','ink',14);label(b,348,'GitHub Pages','ink',14)
        }
        label(m,352,cfg.result,resultTone,14,'middle',500);
      }else{
        h=445;
        const flow=sign||post,cy=[76,189,302];
        cfg.data.forEach(([a,t,u],i)=>smallNode(a,cy[i],t,u,i===1?resultTone:'ink'));
        if(sign||post)badge(71,201,'seal',.53);
        if(post||ok||fail)badge(71,post?315:89,'seal',.53);
        if(ok)badge(71,315,'seal',.53);
        if(fail)stop(73,316);
        for(let i=0;i<2;i++){
          const lo=cy[i]+34,hi=cy[i+1]-33;
          const rev=i===1&&!flow,c=i===1&&fail?'bad':'dns';
          arrow(51,rev?hi:lo,51,rev?lo:hi,c,false,i===1&&(sign||fail));
          label(103,(lo+hi)/2+4,cfg.edges[i].join(' · '),c,12,'start')
        }
        line('M10 352H'+(w-10),'rule',false,1);
        drawObj(ok?'shield':sign?'key':post?'record':'browser',51,396,.62);
        if(fail)stop(72,408);
        label(96,389,sign?'尚未接通信任链':post?'登记新公钥的摘要':ok?'验证通过 · 返回 IP':'验证失败 · SERVFAIL',resultTone,13.5,'start',500);
        label(96,411,sign?'先检查两台权威服务器':post?'不能沿用旧 DS':ok?'随后再用 HTTPS 打开网页':'尚未连接到网页服务器','dim',12,'start')
      }
      return h;
    }

    function draw(force = false) {
      const width = svg.getBoundingClientRect().width
      if (!width) return
      // Keep a readable diagram at all three type settings. Increasing the
      // type size reduces the logical canvas width and can switch to a column.
      const scale = parseFloat(getComputedStyle(root).fontSize) / 15
      if (!force && width === lastWidth && scale === lastScale) return
      lastWidth = width
      lastScale = scale
      const viewWidth = Math.max(280, Math.floor(width / scale))
      // Give the vertical layout the same left and right margins on small tablets.
      const w = viewWidth < 544 ? Math.min(300, viewWidth) : viewWidth
      canvas.replaceChildren()
      canvas.setAttribute('transform', 'translate(' + (viewWidth - w) / 2 + ' 0)')
      const h = prefix === 'lm' ? drawRoute(w) : drawSignatures(w)
      svg.setAttribute('viewBox', '0 0 ' + viewWidth + ' ' + h)
      svg.setAttribute('height', Math.round(h * width / viewWidth))
    }

    function activate(button) {
      state = button.dataset.scene
      root.dataset.active = state
      for (const other of buttons) other.setAttribute('aria-pressed', String(other === button))
      select.value = state
      desc.textContent = text.textContent = get('[data-guide="' + state + '"]').textContent
      draw(true)
    }
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => activate(button))
      button.addEventListener('keydown', event => {
        if (event.ctrlKey || event.altKey || event.metaKey) return
        const count = buttons.length
        const next = {
          ArrowRight: (index + 1) % count,
          ArrowLeft: (index + count - 1) % count,
          Home: 0,
          End: count - 1
        }[event.key]
        if (typeof next !== 'number') return
        event.preventDefault()
        buttons[next].focus()
        activate(buttons[next])
      })
    })
    select.addEventListener('change', () => activate(buttons[select.selectedIndex]))
    root.querySelectorAll('[data-move]').forEach(b => b.addEventListener('click', () => {
      activate(buttons[(select.selectedIndex + Number(b.dataset.move) + buttons.length) % buttons.length])
    }))
    if (prefix === 'lm') {
      document.querySelectorAll('[data-route]').forEach(a => a.addEventListener('click', () => {
        const target = buttons.find(btn => btn.dataset.scene === a.dataset.route)
        if (target) activate(target)
      }))
    }
    root.classList.add('is-ready')
    activate(buttons[0])
    if (window.ResizeObserver) {
      new ResizeObserver(() => draw()).observe(root)
    } else {
      window.addEventListener('resize', () => draw())
    }
  }
})()
