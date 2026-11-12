import { NextRequest, NextResponse } from "next/server";
export function proxy(request:NextRequest){const path=request.nextUrl.pathname;if(path==="/solos"||path.startsWith("/solos/fundadores")||path.startsWith("/api/ghost/")||path.startsWith("/api/solos/founder")||path.startsWith("/api/solos/fundad"))return new NextResponse("Not found",{status:404,headers:{"X-Robots-Tag":"noindex"}});return NextResponse.next();}
export const config={matcher:["/solos/:path*","/api/ghost/:path*","/api/solos/:path*"]};
