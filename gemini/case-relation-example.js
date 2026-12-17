(() => {
  const id='SYN-UI49-E22-C1';
  const row=Object.freeze({id,name:'星桥城市展厅',industry:'室内展陈',region:'中国',products:Object.freeze([]),frontendVisible:false,coverArt:null,imageCount:0,registeredVideoCount:0,playableVideoCount:0,docCount:1,accessPolicy:'示例 · 只读',maintainer:'示例',updatedAt:'示例',summary:'展厅导览与空间展示示例'});
  const evidence=Object.freeze({caseId:id,objectId:'SYN-UI49-E22-R1',revision:'SYN-UI49-E22-V1',title:'星桥城市展厅导览说明',status:'已关联同一示例案例'});
  window.AotoCaseRelationExample=Object.freeze({row,evidence,read(t){
    return t&&t.caseId===id&&t.objectId===evidence.objectId&&t.revision===evidence.revision?evidence:null;
  }});
})();
