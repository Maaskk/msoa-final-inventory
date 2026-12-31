import grpc from "@grpc/grpc-js";
import {loadSync} from "@grpc/proto-loader";
import {fileURLToPath} from "node:url";
import {tls} from "./security.mjs";
const {Inventory}=grpc.loadPackageDefinition(loadSync(fileURLToPath(new URL("./contracts/inventory.proto",import.meta.url)),{longs:Number,defaults:true})).msoa.inventory.v1;
export async function startInventoryRpc(check){
 const identity=tls("inventory");
 const server=new grpc.Server();
 server.addService(Inventory.service,{checkStock(call,done){try{done(null,{available:check(call.request.items)});}catch(e){done({code:e.status===400?grpc.status.INVALID_ARGUMENT:grpc.status.INTERNAL,message:"Stock check failed"});}}});
 const credentials=grpc.ServerCredentials.createSsl(identity.ca,[{private_key:identity.key,cert_chain:identity.cert}],true);
 await new Promise((resolve,reject)=>server.bindAsync("0.0.0.0:50051",credentials,e=>e?reject(e):resolve()));
 console.log("Inventory gRPC ready (mTLS)");return server;
}
export async function checkInventory(items){
 const identity=tls("orders");
 const client=new Inventory(process.env.INVENTORY_GRPC_ADDRESS,grpc.credentials.createSsl(identity.ca,identity.key,identity.cert),{"grpc.ssl_target_name_override":"inventory","grpc.default_authority":"inventory"});
 try{return await new Promise((resolve,reject)=>client.checkStock({items},{deadline:Date.now()+2000},(e,r)=>e?reject(e):resolve(r.available)));}finally{client.close();}
}
