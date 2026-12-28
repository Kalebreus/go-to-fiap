export type Board = {kind:"sum"|"squares"|"percent";title:string;steps:string[];values?:number[];jumps?:number[];rate?:number;base?:number};
export type Answer = {title:string;body:string;example?:string;tip?:string;transfer?:string;lid?:string;board?:Board|null};
export type Message = {question:string;answer:Answer};
export type Question = {id:string;q:string;a:string[];c:number;lid:string;s:string;topic:string;n:number};
export type Exercise={q:Question;choice:number|null};
export type Lesson={id:string;t:string;s:string;n:number;label:string};
export type Snapshot={messages:Message[];exercise:Exercise|null;context:{from:string}|null;recommendation:{title:string;reason:string;id:string}|null;stats:{n:number;good:number;due:number;total:number};lessons:Lesson[]};
export type Bridge={
 snapshot:()=>Snapshot;
 ask:(q:string,topic?:string)=>Message|null;
 practice:()=>Exercise|null;
 choose:(choice:number)=>{exercise:Exercise;message:Message;ok:boolean}|null;
};
export type StudioConfig={firebase:null|{apiKey:string;authDomain:string;projectId:string;appId:string;storageBucket?:string;messagingSenderId?:string};backendUrl:string|null};
declare global {
 interface Window {CleverStudioConfig?:StudioConfig;CleverMarinaBridge?:Bridge;CleverMarinaUI?:{mount:(el:HTMLElement)=>void;unmount:()=>void};SpeechRecognition?:any;webkitSpeechRecognition?:any;}
}
