import fs from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
const cfg=JSON.parse(await fs.readFile(new URL('./config.json',import.meta.url)));
const dir=new URL('./data/',import.meta.url);
await fs.mkdir(dir,{recursive:true});
const token=process.env.GITHUB_TOKEN;
const headers={'User-Agent':'profile-cards','Accept':'application/vnd.github+json',...(token?{Authorization:'Bearer '+token}:{})};
async function req(url,opts={}){
  const r=await fetch(url,{...opts,headers:{...headers,...opts.headers},signal:AbortSignal.timeout(25000)});
  if(!r.ok) throw Error('GitHub '+r.status+' for '+new URL(url).pathname);
  return r;
}
const base='https://api.github.com';
const user=await (await req(base+'/users/'+cfg.user)).json();
const avatar=new URL(user.avatar_url);
if(avatar.protocol!=='https:'||avatar.hostname!=='avatars.githubusercontent.com') throw Error('Unexpected avatar origin');
avatar.searchParams.set('s','240');
const a=await fetch(avatar,{signal:AbortSignal.timeout(25000)});
if(!a.ok) throw Error('Avatar HTTP '+a.status);
await fs.writeFile(new URL('./avatar.img',dir),Buffer.from(await a.arrayBuffer()));
if(!token){console.log('Public avatar fetched; no GITHUB_TOKEN, so live stats were not refreshed.');process.exit(0);}
const query=`query($login:String!,$cursor:String,$from:DateTime!,$to:DateTime!){
 user(login:$login){
  followers{totalCount}
  contributionsCollection(from:$from,to:$to){
   totalCommitContributions totalPullRequestContributions totalIssueContributions
   contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel weekday}}}
  }
  repositories(first:100,after:$cursor,ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false){
   totalCount pageInfo{hasNextPage endCursor}
   nodes{stargazerCount languages(first:100,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}
  }
 }
}`;
const stop = new Date(); stop.setUTCHours(0,0,0,0);
const start = new Date(stop); start.setUTCDate(start.getUTCDate()-364);
let cursor=null, stats,calendar,languages={}, stars=0;
do {
 const json=await (await req(base+'/graphql',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query,variables:{login:cfg.user,cursor,from:start.toISOString(),to:stop.toISOString()}})})).json();
 if(json.errors||!json.data?.user) throw Error('GitHub GraphQL: '+JSON.stringify(json.errors??'user missing'));
 const {contributionsCollection:c,repositories:r,followers}=json.data.user;
 calendar??=c.contributionCalendar;
 stats??={commits:c.totalCommitContributions,prs:c.totalPullRequestContributions,issues:c.totalIssueContributions,repos:r.totalCount,followers:followers.totalCount};
 for(const repo of r.nodes){
  stars+=repo.stargazerCount;
  for(const l of repo.languages.edges) languages[l.node.name]=(languages[l.node.name]??0)+l.size;
 }
 cursor=r.pageInfo.hasNextPage?r.pageInfo.endCursor:null;
 if(cursor) await delay(100);
}while(cursor);
await fs.writeFile(new URL('./github.json',dir),JSON.stringify({stats:{...stats,stars},calendar,languages},null,2)+'\n');
console.log('Fetched the contribution calendar and public, non-fork repo stats.');
