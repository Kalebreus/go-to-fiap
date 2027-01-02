const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const validator=require("../feed-validation.js");
const feed=JSON.parse(fs.readFileSync(path.join(__dirname,"../feed.json"),"utf8"));
const mutate=(f)=>{const d=structuredClone(feed);f(d);return d};
test("accepts current and valid empty curated feeds",()=>{
 assert.equal(validator.valid(feed),true);
 assert.equal(validator.valid({updated:"2027-01-02",items:[],resources:[]}),true);
});
test("rejects malformed records, invalid dates, duplicate entries and excessive lengths",()=>{
 for(const d of [
  null,{},mutate(d=>d.updated="2027-02-30"),mutate(d=>d.items.push(null)),
  mutate(d=>d.items[0].title=""),mutate(d=>d.items[0].desc={}),
  mutate(d=>d.items[0].type="Provas"),mutate(d=>d.items[0].date="2027-13-01"),
  mutate(d=>d.resources[0].s="other"),mutate(d=>delete d.resources[0].id),
  mutate(d=>d.resources[0].id="invalid:id"),mutate(d=>d.resources[0].id=d.resources[1].id),
  mutate(d=>d.items[0].url=d.items[1].url),mutate(d=>d.resources[0].title=d.resources[1].title.toUpperCase()),
  mutate(d=>d.items=Array(76).fill(d.items[0])),mutate(d=>d.resources=Array(101).fill(d.resources[0])),
  mutate(d=>d.items[0].title_en=42)
 ])assert.throws(()=>validator.assertValid(d),/Curadoria inválida/);
});
test("only accepts absolute HTTP(S) URLs without embedded credentials",()=>{
 for(const href of ["javascript:alert(1)","data:text/html,hi","//example.edu","https://user:secret@example.edu","https://"," https://example.edu","https://example.edu\n"])assert.equal(validator.httpURL(href),null);
 for(const href of ["https://example.edu","http://example.edu/path","https://example.edu/?a=1"])assert(validator.httpURL(href));
 assert.equal(validator.valid(mutate(d=>d.items[0].url="javascript:alert(1)")),false);
});
test("page and worker share validation before accepting or caching feeds",()=>{
 const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
 assert.match(read("index.html"),/feed-validation\.js/);
 assert.match(read("app.js"),/independentFeed\(CleverFeedValidation\.assertValid\(payload\)\)/);
 assert.match(read("sw.js"),/importScripts\([^\n]*feed-validation\.js/);
 assert.match(read("sw.js"),/return CleverFeedValidation\.assertValid\(data\)/);
});
