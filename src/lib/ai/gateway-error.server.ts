import { APICallError, NoObjectGeneratedError } from 'ai';
export function gatewayFailure(error:unknown):{status:number;message:string;pause:boolean;reason:string}{
 let source:unknown=error;
 if(NoObjectGeneratedError.isInstance(error)&&error.cause)source=error.cause;
 if(APICallError.isInstance(source)){
  const status=source.statusCode??500;let message=source.message,type='';
  try{const body=JSON.parse(source.responseBody??'{}') as {message?:string;error?:{message?:string;type?:string};type?:string};message=body.error?.message??body.message??message;type=body.error?.type??body.type??'';}catch{/* Keep SDK's safe API error. */}
  return {status,message,pause:[401,402,403,404].includes(status),reason:type||`http_${status}`};
 }
 return {status:422,message:source instanceof Error?source.message:'The AI result could not be verified. No calling list was accepted.',pause:false,reason:'invalid_output'};
}