window.mountProductDetail=function(mount,{prod,nav,gallery,actions,sitesHtml,docsHtml,casesHtml,docCount,caseCount},escapeHtml){
 mount.innerHTML = `
        <section class="band">
          <div class="container">
            ${nav}<div class="dl-hero-grid" id="sec-overview" tabindex="-1">
              <div class="dl-hero-info">
                <div class="dl-hero-top">
                  <span class="tag tag-blue">${escapeHtml(prod.badge)}</span>
                  <h1 class="dl-h1" id="detail-h1" tabindex="-1">${escapeHtml(prod.name)}</h1>
                  <div class="dl-pills">${prod.pills.map(p => `<span class="tag">${escapeHtml(p)}</span>`).join('')}</div>
                  <p class="dl-desc">${escapeHtml(prod.description)}</p>
                </div>

                <div class="dl-hero-bottom">
                  <div>
                    <div class="site-status-label">全球官网上线情况</div>
                    <div class="site-status-row">${sitesHtml}</div>
                  </div>
                  <div class="dl-cta-row">
                    ${actions}</div>
                </div>
              </div>

              ${gallery}</div>
          </div>
        </section>

        <div class="product-shelf" style="--docs:${Math.max(1,Math.min(2,docCount))};--related:${Math.max(1,Math.min(2,caseCount))}"><section class="band" id="dl-brochures"><div id="documents" tabindex="-1">
          <div class="container">
            <div class="dl-col-head">
              <div class="group-title-wrap"><h2 class="dl-col-title">产品彩页与资料</h2><span class="group-count tabular">${docCount}</span></div>
            </div>
            <div class="materials-list">${docsHtml}</div>
          </div>
        </div></section>

        <section class="band" id="dl-cases"><div id="related-cases" tabindex="-1">
          <div class="container">
            <div class="dl-col-head">
              <div class="group-title-wrap"><h2 class="dl-col-title">关联案例</h2><span class="group-count tabular">${caseCount}</span></div>
            </div>
            ${casesHtml}
          </div>
        </div></section></div>
      `;
 mount.dataset.detailView="product";
};