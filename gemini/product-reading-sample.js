(() => {
  'use strict';
  const fixture={"id":"SYN-UI49-R13-P1","name":"观澜展屏","model":"观澜展屏","summary":"面向室内展陈与入口导览的显示方案示例。","updatedAt":"示例","items":[{"kind":"doc","id":"SYN-UI49-R13-M1","title":"观澜展屏｜安装说明","path":"/verify/product-relations/SYN-UI49-R13-M1--SYN-UI49-R13-MV1--SYN-UI49-R13-F1--SYN-UI49-R13-FV1.html"},{"kind":"case","id":"SYN-UI49-R13-C1","title":"栖岸设计周入口展廊","path":"/verify/product-relations/SYN-UI49-R13-C1--SYN-UI49-R13-CV1.html"}]};
  fixture.items=Object.freeze(fixture.items.map(Object.freeze));
  function read(id,kind,value) {
    return id===fixture.id ? fixture.items.find(row=>row.kind===kind&&row.id===value) : undefined;
  }
  function show(mount,item) {
    if(!mount?.isConnected||read(fixture.id,item?.kind,item?.id)!==item)return false;
    const frame=document.createElement('iframe');
    frame.title=item.title;frame.sandbox='';frame.src=item.path;
    frame.style.cssText='width:100%;height:46dvh;border:0;display:block';
    mount.replaceChildren(frame);
    return true;
  }
  const awardExample=Object.freeze({kind:'fictional-example',name:'展陈创意示范奖（虚构）'});
  window.AotoProductReadingSample=Object.freeze({...fixture,awardExample,read,show});
})();
