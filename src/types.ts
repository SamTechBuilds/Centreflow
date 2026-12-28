export type EStatus='New'|'Contacted'|'Follow-up'|'Interested'|'Admitted'|'Not Interested';
export interface Enquiry{id:string;name:string;phone:string;email:string;course:string;source:string;date:string;staff:string;status:EStatus;notes:string;followUp:string;studentId?:string}
export interface Student{id:string;sid:string;name:string;phone:string;email:string;course:string;batch:string;joined:string;status:'Active'|'Inactive'|'Completed';fee:number;log:{d:string;t:string}[];guardian?:string}
export interface Payment{id:string;studentId:string;amount:number;date:string;method:string}
export interface Att{id:string;studentId:string;date:string;status:'Present'|'Absent'|'Late'}
export interface Course{name:string;fee:number;duration:string;batches:string[]}
export interface Centre{name:string;phone:string;address:string}
export interface DB{enquiries:Enquiry[];students:Student[];payments:Payment[];attendance:Att[];courses:Course[];centre:Centre}
