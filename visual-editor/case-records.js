window.aotoCaseRecords=[
  {
    "id": "qa-figma-case-3",
    "name": "南岸零售展示",
    "industry": "新零售",
    "region": "日本 · 2024",
    "products": [],
    "frontendVisible": true,
    "coverArt": null,
    "imageCount": 0,
    "registeredVideoCount": 0,
    "playableVideoCount": 0,
    "docCount": 0,
    "accessPolicy": "访问 0 · 下载 0 次",
    "maintainer": "案例资料维护",
    "updatedAt": "2026-12-15 08:00",
    "summary": ""
  },
  {
    "id": "qa-figma-case-1",
    "name": "QA 案例 A",
    "industry": "影视",
    "region": "中国 · 2025",
    "products": [
      "QA 产品 A",
      "QA 合成产品 C"
    ],
    "frontendVisible": true,
    "coverArt": "retail-showroom",
    "imageCount": 2,
    "registeredVideoCount": 0,
    "playableVideoCount": 0,
    "docCount": 0,
    "accessPolicy": "访问 0 · 下载 0 次",
    "maintainer": "案例资料维护",
    "updatedAt": "2026-12-15 08:00",
    "summary": ""
  },
  {
    "id": "qa-figma-case-2",
    "name": "QA 案例 B",
    "industry": "项目案例",
    "region": "—",
    "products": [],
    "frontendVisible": false,
    "coverArt": null,
    "imageCount": 0,
    "registeredVideoCount": 0,
    "playableVideoCount": 0,
    "docCount": 0,
    "accessPolicy": "访问 0 · 下载 0 次",
    "maintainer": "案例资料维护",
    "updatedAt": "2026-12-15 08:00",
    "summary": ""
  }
];
for(const row of window.aotoCaseRecords){
  try{
    const saved=JSON.parse(sessionStorage.getItem('canvas:case:v1:'+row.id));
    if(saved?.fullEdit?.id===row.id && saved.id===row.id) Object.assign(row,saved);
  }catch{}
}
window.storeCaseRow=row=>{
  try{sessionStorage.setItem('canvas:case:v1:'+row.id,JSON.stringify(row));return true}catch{return false}
};
