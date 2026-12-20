import { sitePath } from "@/sitePath";
import { DEFAULT_LAYOUT } from "./layoutDefaults";

export const storageKey = "agc-demo-v1";
type Row = Record<string, any>;
type Store = Record<string, Row[]>;

// Available during static rendering, before browser storage is ready.
export const demoAdmin = {
  id: "u0", name: "Demo Administrator", username: "admin",
  email: "user0@example.test", role: "Administrator", status: "Active",
};

export const demoStaff = {
  id: "u1", name: "Demo Coordinator", username: "coordinator",
  email: "user1@example.test", role: "Staff", status: "Active",
};

function seed(): Store {
  const day = (offset:number) => new Date(Date.now()+offset*86400000).toISOString();
  const year = String(new Date().getFullYear());
  const common = {convocation_year:year,created_at:day(-10)};
  const timeline = {...common,id:1,open_date:day(-14),close_date:day(21),is_active:true,is_manually_closed:false};
  const faculties = ["Applied Sciences","Management Studies","Agriculture","Technology"].map((name,i)=>({id:String(i+1),name,...common}));
  const degrees = ["Computer Science","Business Administration","Agriculture","Engineering Technology","Information Systems","Accounting","Food Science","Biosystems Technology"].map((subject,i)=>({
    ...common,id:"d"+i,code:["CS","BBA","AGR","ET","IS","ACC","FS","BST"][i],faculty:faculties[i%4].name,
    degree_no:i+1,name_en:"Bachelor of "+subject,name_si:"උපාධිය",name_ta:"பட்டம்",type:i===5?"External":"Internal",
    import_order:i+1,allocated_order:i+1,session_number:1+i%2,duration:"4 Years",start_date:"2022-01-10"
  }));
  const sessions = [1,2].map(n=>({...common,id:n,session_number:n,session_name:n===1?"Morning":"Afternoon",
    session_date:day(35).slice(0,10),session_time:n===1?"09:00":"14:00",faculty_1:faculties[n-1].name,faculty_2:faculties[n+1].name,faculty_order:{}}));
  const names = ["Amaya","Ravi","Mira","Dilan","Nila","Kavish","Anika","Isuru","Asha","Naveen","Shani","Arun"];
  const surname = ["Perera","Silva","Fernando","Kumar","Jayasinghe","Raman","Dias","Nadarajah"];
  const students = Array.from({length:96},(_,i)=>{
    const d=degrees[i%8], first=names[i%12], last=surname[Math.floor(i/12)];
    const approved=i%7<4, submitted=i%7!==6, correction=i%7===5;
    const attending=!submitted?null:i%11===8?"postponed":i%5===3?"false":"true";
    return {...common,id:"s"+i,index_no:"IDX"+(1000+i),nic_no:"DEMO"+(100000+i),registration_no:"DEMO/"+d.code+"/"+(1001+i),
      email:"student"+i+"@example.test",full_name:first+" "+last,name_with_initials:first[0]+". "+last,
      address:(i+1)+" Sample Lane, Demo City",contact_no:"0000000000",faculty:d.faculty,degree_id:d.id,degree_code:d.code,
      degree_name_en:d.name_en,degree_name:d.name_en,degree_type:d.type,degree_faculty:d.faculty,degree_no:d.degree_no,degree_number:d.degree_no,degree_duration:d.duration,
      gpa:(3.9-i%13/10).toFixed(2),class:["First Class","Second Class Upper Division","Second Class Lower Division","Pass"][i%4],
      attending_convocation:attending,attendance_confirmed:submitted,confirmed_at:submitted?day(-2):null,
      verification_status:approved?"Approved":correction?"Name Correction Requested":"Pending Verification",
      name_correction_request:correction?first+" D. "+last:null,name_correction_proof_path:correction?sitePath("/sample.svg"):null,
      profile_photo_path:sitePath("/portrait.svg"),payment_slip_path:sitePath("/sample.svg"),email_sent:i<90,confirmation_email_sent:approved,
      session_number:d.session_number,seat_number:approved&&attending==="true"?1+Math.floor(i/2):null,
      certificate_number:approved?String(20260001+i):null,import_order:i+1,effective_date:day(-60),graduation_date:day(35)};
  });
  const academics = Array.from({length:24},(_,i)=>({...common,id:"a"+i,name:"Dr. "+names[i%12]+" "+surname[6-Math.floor(i/12)],
    email:"academic"+i+"@example.test",upf_no:String(4000+i),nic_no:"DEMO"+(200000+i),faculty:faculties[i%4].name,
    designation:i%3?"Senior Lecturer":"Professor",appointment_date:"2017-01-12",procession:i%3?"academic_staff":"senate",
    response_submitted:i>3,submitted_at:i>3?day(-1):null,attending_convocation:i%7!==5,preferred_sessions:[1+i%2],
    eligible_cloak:"Ph.D",email_sent:true,session_number:1+i%2,seat_number:i+1,session_seating:{},excluded_sessions:[],
    change_request_status:i===5?"Pending":null,requested_designation:i===5?"Professor":null}));
  const staff = [
    {...common, ...demoAdmin},
    {...common, ...demoStaff},
  ];
  const logs=["Registration opened","Student invitations prepared","Staff directory imported","Session seats allocated","Profile approved"].reverse()
    .map((action_taken,i)=>({id:String(i),action_taken,admin_name:staff[0].name,event_type:"Registration",severity:"INFO",timestamp:day(-i),metadata:{}}));
  const templates=["magic_link","confirmation","rejection","in_absentia","pass_page_1","pass_page_2","pass_page_3","pass_page_4"].map(template_key=>({
    template_key,subject:"Graduation · "+template_key.replaceAll("_"," "),body:"<p>Dear graduate,</p><p>Please review your details in the graduation portal.</p><p>Examinations Division · Demo</p>"}));
  return {students,academics,staff,logs,faculties,degrees,timeline:[timeline],"timeline/staff":[{...timeline}],
    "convocation-sessions":sessions,"email-templates":templates,"certificate-layout":[DEFAULT_LAYOUT]};
}

export function readDemo(): Store {
  const saved=sessionStorage.getItem(storageKey);
  if(saved)return JSON.parse(saved);
  const db=seed();
  sessionStorage.setItem(storageKey,JSON.stringify(db));
  return db;
}

export function demoSessions(db: Store) {
  return db["convocation-sessions"].map(session => ({
    ...session,
    degrees: db.degrees.filter(degree => degree.session_number === session.session_number),
  }));
}

export const studentProfile = (db: Store) => db.students[6];
export const academicProfile = (db: Store) => db.academics[0];

// Only the copied UI imports this adapter. Unknown operations never reach the network.
export async function demoFetch(input: RequestInfo | URL, init:RequestInit={}): Promise<Response>{
  const url=new URL(input instanceof Request?input.url:String(input),location.origin);
  const path=url.pathname.replace(/^\/api\/(admin\/)?/,"");
  const q=url.searchParams, method=init.method||"GET";
  const body=typeof init.body==="string"?JSON.parse(init.body):{};
  const db=readDemo();
  const {students,academics,degrees,staff}=db;
  const sessions=demoSessions(db);
  function ok(data:unknown=null,extra:Row={}){
    if(method!=="GET"){
      try{ sessionStorage.setItem(storageKey,JSON.stringify(db)); }
      catch{ return Response.json({success:false,error:"Demo storage is full. Reset the demo or use smaller files."},{status:507}); }
    }
    return Response.json({success:true,data,...extra});
  }
  const unavailable=()=>Response.json({success:false,error:"This server operation is unavailable in the offline demo."},{status:501});
  switch(path){
    case "auth/session": case "auth/login": return ok(null,{user:location.pathname.startsWith(sitePath("/staff/"))?demoStaff:demoAdmin});
    case "auth/logout": case "student/auth/logout": case "academic-staff/logout": return ok();
    case "registration-status":{
      const open=(t:Row)=>!t.is_manually_closed&&Date.parse(t.open_date)<=Date.now()&&Date.parse(t.close_date)>Date.now();
      return ok(null,{isStudentRegOpen:open(db.timeline[0]),isStaffRegOpen:open(db["timeline/staff"][0])});
    }
    case "registry/status":return ok(null,{hasStudents:students.length>0});
    case "emails-count":return ok(null,{count:students.filter(s=>s.email_sent).length});
    case "active-session":return method==="GET"?ok(db.timeline):unavailable();
    case "timeline":case "timeline/staff":
      Object.assign(db[path][0],body);
      return ok(db[path][0]);
    case "student/profile/upload": case "academic-staff/upload-proof":{
      const file=init.body instanceof FormData?init.body.get("file"):null;
      if(!(file instanceof File)||!["image/jpeg","image/png","image/webp","application/pdf"].includes(file.type))return unavailable();
      if(file.size>1000000)return Response.json({error:"Use a demo file smaller than 1 MB."},{status:413});
      const link=await new Promise<string>((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(String(reader.result));
        reader.onerror=()=>reject(reader.error);
        reader.readAsDataURL(file);
      });
      return ok(null,{url:link,filePath:link});
    }
    case "student/profile":{
      const row=studentProfile(db);
      Object.assign(row,body);
      if(typeof row.attending_convocation==="boolean")row.attending_convocation=String(row.attending_convocation);
      if(body.attendance_confirmed){
        row.confirmed_at=new Date().toISOString();
        row.verification_status=row.name_correction_request?"Name Correction Requested":"Pending Verification";
      }
      return ok(row);
    }
    case "academic-staff/profile":{
      const row=academicProfile(db);
      Object.assign(row,body);
      if(method==="POST"){
        row.response_submitted=true;
        row.submitted_at=new Date().toISOString();
        if(body.request_change)row.change_request_status="Pending";
      }
      return ok(row,{availableSessions:sessions});
    }
    case "academic-staff/list":return ok(academics.filter(a=>!q.get("category")||a.procession===q.get("category")));
    case "academic-staff/designations":return method==="GET"?ok(["Professor","Senior Lecturer","Lecturer","Dean"]):unavailable();
    case "academic-staff/procession-prefixes":return method==="GET"?ok({}):unavailable();
    case "academic-staff/manual-add":
      academics.push({...body,id:crypto.randomUUID(),response_submitted:false,preferred_sessions:[],session_seating:{}});
      return ok();
    case "academic-staff/update":case "academic-staff/toggle-bypass":case "academic-staff/review-change":{
      const row=academics.find(a=>a.id===(body.staffId||body.id));
      if(!row)return unavailable();
      if(path.endsWith("/update"))Object.assign(row,body);
      else if(path.endsWith("toggle-bypass"))row.timeline_bypass=body.bypassState;
      else {
        row.change_request_status=body.action==="approve"?"Approved":body.action==="reject"?"Rejected":null;
        row.change_request_rejection_reason=body.rejectionReason;
        if(body.action==="approve"){
          row.designation=row.requested_designation||row.designation;
          row.appointment_date=row.requested_appointment_date||row.appointment_date;
        }
      }
      return ok(row,{message:"Demo profile updated."});
    }
    case "review/manual-add":
    case "review":{
      if(method==="PATCH"||path==="review/manual-add"){
        const degree=degrees.find(d=>d.id===body.degree_id);
        const row=method==="PATCH"?students.find(s=>s.id===body.id):{
          id:crypto.randomUUID(),attendance_confirmed:false,email_sent:false,verification_status:"Pending Verification",
          attending_convocation:null,import_order:students.length+1
        };
        if(!row||!degree)return unavailable();
        Object.assign(row,body,{degree_code:degree.code,degree_type:degree.type,degree_name_en:degree.name_en,
          degree_name:degree.name_en,faculty:degree.faculty,session_number:degree.session_number});
        if(method==="POST")students.push(row);
        return ok(row);
      }
      if(method!=="GET"){
        const row=students.find(s=>s.id===body.studentId);
        if(!row||!["approve","reject","revoke"].includes(body.action))return unavailable();
        const approve=body.action==="approve";
        if(approve&&row.name_correction_request)row.full_name=row.name_correction_request;
        row.verification_status=approve?"Approved":"Pending Verification";
        row.attendance_confirmed=approve;
        row.certificate_number=approve?String(20260001+students.indexOf(row)):null;
        db.logs.unshift({ ...db.logs[0],id:crypto.randomUUID(),action_taken:body.action+" · "+row.registration_no,timestamp:new Date().toISOString()});
        return ok(row);
      }
      const filters:Record<string,string>={id:"id",faculty:"faculty",degreeId:"degree_id",status:"verification_status",session:"session_number",class:"class",emailSent:"email_sent",convocationYear:"convocation_year"};
      const response=q.get("responseStatus");
      const attendance=q.get("attending");
      const aliases:Record<string,string>={pending:"null",undecided:"null",attending:"true",in_absentia:"false"};
      return ok(students.filter(s=>{
        if(response==="submitted"&&!s.attendance_confirmed)return false;
        if(response==="pending"&&s.attendance_confirmed)return false;
        if(attendance&&String(s.attending_convocation)!==(aliases[attendance]||attendance))return false;
        return Object.entries(filters).every(([key,col])=>!q.get(key)||String(s[col])===q.get(key));
      }));
    }
    case "search":{
      const match=(r:Row)=>Object.values(r).join(" ").toLowerCase().includes((q.get("q")||"").toLowerCase());
      return ok(null,{students:students.filter(match).slice(0,8),staff:academics.filter(match),degrees:degrees.filter(match),sessions:sessions.filter(match)});
    }
    case "sessions":
      if(method!=="GET")return unavailable();
      return ok(sessions.map((s:Row)=>{
        const list=s.degrees.map((d:Row)=>({...d,name:d.name_en,rawFaculty:d.faculty,attendingCount:students.filter(r=>r.degree_id===d.id&&r.attending_convocation==="true"&&r.verification_status==="Approved").length}));
        const info={sessionNumber:s.session_number,sessionName:s.session_name,sessionDate:s.session_date,sessionTime:s.session_time};
        return {...info,groupName:"Session "+s.session_number,faculty_order:{},sessions:[info],degrees:list,degreeCount:list.length,
          totalAttendingCount:list.reduce((n:number,d:Row)=>n+d.attendingCount,0),isSeatingAllocated:true};
      }));
    case "certificate-layout":
      if(method!=="GET")db[path]=[body.layout_data||DEFAULT_LAYOUT];
      return ok(db[path][0]);
    case "student-passes":case "certificates":return method==="GET"?ok({status:"idle",progress:0,total:0}):unavailable();
    case "logs":return ok(db.logs,{total:db.logs.length,hasMore:false});
    case "email-templates":
      if(method!=="GET"){
        const t=db[path].find(t=>t.template_key===body.templateKey);
        if(!t)return unavailable();
        Object.assign(t,body);
        return ok(t);
      }
      return ok(db[path]);
    case "faculties":case "degrees":case "convocation-sessions":{
      if(method==="GET")return ok(db[path]);
      const id=body.id||q.get("id");
      if(method==="DELETE")db[path]=db[path].filter(r=>String(r.id)!==String(id));
      else if(method==="POST")db[path].push({...body,id:crypto.randomUUID()});
      else {
        const row=db[path].find(r=>String(r.id)===String(id));
        if(!row)return unavailable();
        Object.assign(row,body);
      }
      return ok(db[path]);
    }
    case "staff":if(method==="GET")return ok(staff);
  }
  return unavailable();
}
