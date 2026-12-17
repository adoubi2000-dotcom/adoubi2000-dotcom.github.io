// Shared product-copy and display-setting checks. No requests or persistence.
(() => {
  'use strict';
  const fail=(field,message)=>({ok:false,field,message});
  const keys = [
    ['name','产品名称',200], ['series','产品系列',160], ['model','产品型号',160],
    ['description','产品简介',5000], ['ownerName','负责人',80],
    ['productManagerName','产品经理',80], ['wecomContactId','联系人 ID',120]
  ];
  const lists = [
    ['sellingPoints','卖点文字',240], ['tags','标签',80], ['scenarios','应用场景',80]
  ];
  function review(input) {
    if (!input || typeof input!=='object' || Array.isArray(input)) return fail('', '产品字段未载入，请重新打开。');
    const values={};
    for (const [key,title,max] of keys) {
      if(!Object.hasOwn(input,key)&&['productManagerName','wecomContactId'].includes(key)) continue;
      if(typeof input[key]!=='string')return fail(key,title+'未载入，请重新打开。');
      const text=input[key].trim();
      if(key==='name'&&!text)return fail(key,'请填写产品名称。');
      if(text.length>max)return fail(key,title+'不能超过 '+max+' 个字符。');
      values[key]=text;
    }
    for (const [key,title,max] of lists) {
      if(typeof input[key]!=='string')return fail(key,title+'未载入，请重新打开。');
      const list=input[key].split(key==='sellingPoints'?/[\r\n]+/:/[\r\n，,]+/).map(t=>t.trim()).filter(Boolean);
      // The original service retains at most 24 values. Reject overlength drafts rather than silently dropping text.
      if(list.length>24)return fail(key,title+'最多 24 项，请删减后再试。');
      const long=list.findIndex(t=>t.length>max);
      if(long!==-1)return fail(key,title+'第 '+(long+1)+' 项不能超过 '+max+' 个字符。');
      values[key]=key==='sellingPoints'?list.map(t=>t.replace(/\s*[:：]\s*/,'｜')):list;
    }
    if (Object.hasOwn(input,'displayOrder')) {
      const value=input.displayOrder;
      if(typeof value!=='string'||!Number.isInteger(Number(value))||Number(value)<-100000||Number(value)>100000)
        return fail('displayOrder','前台排序须为 -100000 到 100000 之间的整数。');
      values.displayOrder=Number(value);
    }
    if(input.frontendVisible===true && (input.archived===true||input.withdrawn===true))
      return fail('frontendVisible','归档或已下线的产品不能同时设置前台展示。');
    return {ok:true,values};
  }
  if(!Object.hasOwn(window,'aotoProductPresentation')){
    Object.defineProperty(window,'aotoProductPresentation',{value:Object.freeze({format:'local-product-text-1',review})});
  }
})();
