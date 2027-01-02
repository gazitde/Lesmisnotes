'use strict';
window.SiteSEO = {
  image(page,lang='en') {
    const image=page.socialImage||window.SITE_METADATA.pages.home.socialImage;
    return {path:image?.path||'/assets/social-card.png',width:image?.width||1200,height:image?.height||630,type:image?.type||'image/png',alt:image?.alt?.[lang]||(lang==='he'?'LesMisNotes: מדריך עצמאי לעלובי החיים, עם איור מקורי של פריז':'LesMisNotes: an independent Les Misérables guide with an original Paris illustration')};
  },
  structured(lang, route, own) {
    const m = window.SITE_METADATA, p = own || window.CharacterProfiles?.metadata(route,window.location?.search||'') || m.pages[route];
    const r = p.canonicalRoute || route;
    const origin = m.origin, canonical = origin ? `${origin}/${lang}/${r}/` : '';
    const type = route === 'about' ? 'AboutPage' : route === 'contact' ? 'ContactPage' : ['watch', 'listening', 'places', 'recipes', 'resources', 'screen', 'special-events', 'sitemap'].includes(route) ? 'CollectionPage' : 'WebPage';
    const image=this.image(p,lang);
    const page = {'@type':type, name:p.title[lang], description:p.description[lang], inLanguage:lang};
    if (origin) Object.assign(page, {'@id':canonical+'#page', url:canonical, isPartOf:{'@id':origin+'/#website'}, primaryImageOfPage:{'@type':'ImageObject', url:origin+image.path, contentUrl:origin+image.path, width:image.width, height:image.height, encodingFormat:image.type, caption:image.alt}});
    const graph = [page];
    if (origin) {
      graph.push({'@type':'WebSite','@id':origin+'/#website',url:origin+'/',name:'LesMisNotes',alternateName:'Les Mis Notes',inLanguage:['he','en'],description:'An independent bilingual fan guide to Victor Hugo’s Les Misérables and the stage musical.', image:origin+'/icon-512.png'});
      const readerTrail=own?.trail?.(lang)||window.CharacterProfiles?.readerTrail(route,{lang,search:window.location?.search||''});
      if(readerTrail)graph.push({'@type':'BreadcrumbList','@id':canonical+'#breadcrumb',itemListElement:readerTrail.map((item,index)=>({'@type':'ListItem',position:index+1,name:item.label,item:origin+item.href}))});
      else if (r !== 'home') graph.push({'@type':'BreadcrumbList','@id':canonical+'#breadcrumb',itemListElement:[{'@type':'ListItem',position:1,name:lang==='he'?'בית':'Home',item:origin+'/'+lang+'/home/'},...(['novel-journey','musical-journey'].includes(route)?[{'@type':'ListItem',position:2,name:route==='novel-journey'?(lang==='he'?'הספר':'The novel'):(lang==='he'?'המחזמר':'The musical'),item:origin+'/'+lang+'/'+(route==='novel-journey'?'novel':'musical')+'/'}]:[]),...(route.startsWith('character-')?[{'@type':'ListItem',position:2,name:lang==='he'?'הדמויות ומפת הקשרים':'Characters & connections',item:origin+'/'+lang+'/characters/'}]:[]),{'@type':'ListItem',position:route.startsWith('character-')||route.endsWith('-journey')?3:2,name:this.labels?.[r]?.[lang]||p.title[lang],item:canonical}]});
      // Which work a page is about, in the terms search engines already know. The details are the ones the pages themselves give.
      const MUSICAL=['musical','musical-journey','synopsis','before','watch','world','listening','special-events','on-my-own','one-day-more','paris-1980','screen','israel','after'],NOVEL=['novel','novel-journey','reading-2027','hugo','history','prices','names','timeline','places','map','sewers','door','recipes'];
      const novel={'@type':'Book','@id':origin+'/#novel',name:'Les Misérables',alternateName:'עלובי החיים',author:{'@type':'Person',name:'Victor Hugo',sameAs:'https://www.wikidata.org/wiki/Q535'},datePublished:'1862',inLanguage:'fr',sameAs:'https://en.wikipedia.org/wiki/Les_Mis%C3%A9rables'};
      const musical={'@type':'CreativeWork','@id':origin+'/#musical',name:'Les Misérables',alternateName:'עלובי החיים, המחזמר',genre:'Musical theatre',isBasedOn:{'@id':origin+'/#novel'},creator:['Claude-Michel Schönberg','Alain Boublil','Jean-Marc Natel','Herbert Kretzmer'].map(name=>({'@type':'Person',name})),sameAs:'https://en.wikipedia.org/wiki/Les_Mis%C3%A9rables_(musical)'};
      const about=MUSICAL.includes(r)?[musical,novel]:NOVEL.includes(r)?[novel]:['home','characters','compare','quiz','which-character','ideas','my-story'].includes(r)||r.startsWith('character-')?[novel,musical]:[];
      if(about.length){page.about=(MUSICAL.includes(r)?about.slice(0,1):about).map(work=>({'@id':work['@id']}));graph.push(...about)}
      // The four questions printed on the synopsis page, word for word.
      const asked=r==='synopsis'&&window.FieldNotes?.data?.QUICK,i=lang==='he'?0:1;
      if(asked)graph.push({'@type':'FAQPage','@id':canonical+'#faq',inLanguage:lang,isPartOf:{'@id':canonical+'#page'},mainEntity:asked.map(q=>({'@type':'Question',name:q[0][i],acceptedAnswer:{'@type':'Answer',text:q[1][i]}}))});
      if(r==='my-story')graph.push({'@type':'Article','@id':canonical+'#article',headline:p.title[lang].split(' | ')[0],inLanguage:lang,mainEntityOfPage:{'@id':canonical+'#page'},image:origin+image.path,author:{'@type':'Person',name:lang==='he'?'דן־אייל גזית':'Dan-Eyal Gazit',url:canonical}});
      const breadcrumb=graph.find(node=>node['@type']==='BreadcrumbList');
      if(breadcrumb)page.breadcrumb={'@id':breadcrumb['@id']};
    }
    return {'@context':'https://schema.org','@graph':graph};
  }
};
