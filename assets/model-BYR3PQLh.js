import{ak as Ca,N as It,S as tn,V as pt,a as ke,g as kr,f as Dt,x as Ne,al as La,w as Jn,W as wi,cM as nn,d as nt,aq as Vt,H as Dn,a1 as Kt,D as bt,B as _t,h as rn,cH as gt,cN as wa,c4 as mn,c5 as an,U as rt,X as mi,Z as pn,M as Qt,cF as _i,Y as Pa,c as lt,_ as Da,ab as Fn,e as wt,a4 as bn,a5 as gi,a2 as _n,a3 as gn,a0 as zr,cd as Ua,cO as Yt,aW as zt,ae as Un,cb as vi,ca as Wt,L as Pt,aE as jt,b2 as Cn,aH as Ia,aI as ya,a7 as cn,cP as Na,cQ as Oa,cR as Fa,cS as Ba,aJ as Ha,aK as Ga,aL as Va,aM as ka,aN as za,aO as Wa,aP as Xa,aQ as Ka,aR as Ya,aS as qa,a8 as $a,an as Wr,ao as Xr,ap as Ln,ar as xn,as as un,at as Kr,au as Xt,av as Za,aw as ja,ax as Qa,ay as Ja,az as Yr,aA as eo,aB as to,aC as no,ai as io,v as Ve,cT as ro,cU as ao,cV as oo,P as qr,y as xt,bc as wn,b6 as $r,b7 as Zr,cW as jr,$ as Ei,b8 as so,b9 as co,ba as lo,bb as fo,am as Qr,aF as kt,bd as uo,be as po,bf as ho,bg as Jr,bh as mo,bi as ea,bj as ta,bk as Bn,bl as Hn,bm as Gn,bn as Vn,ag as $e,bo as Pi,bp as Di,bq as Ui,br as Ii,bs as yi,bt as Ni,bu as Oi,bv as Fi,bw as Bi,bx as Hi,by as Gi,bz as Vi,bA as ki,bB as zi,bC as Wi,bD as Xi,bE as Ki,bF as Yi,bG as qi,bH as $i,bI as Zi,bJ as ji,cX as Qi,cY as Ji,bK as er,bL as tr,bM as nr,bN as ir,a_ as ei,a$ as ti,b0 as ni,b1 as ii,b3 as ri,b4 as ai,b5 as oi,aT as _o,aU as rr,aV as go,J as An,a6 as vo,aX as ar,aY as or,aZ as sr,ac as si,ad as ci,cE as Eo,cD as na,cZ as So,cI as To,cJ as Mo,c_ as ia,c$ as cr,E as ra,aG as lr,aD as aa,ce as xo,cf as Ao,cg as Ro,d0 as fr,d1 as dt,d2 as bo,d3 as Co,d4 as Lo,u as oa,t as wo,s as Po,r as Do,q as Uo,p as Io,C as yo,d5 as No,T as li,d6 as Oo,K as Fo,O as Bo,Q as Ho,cy as Go,cx as Vo,d7 as ko,d8 as fi,d9 as sa,da as zo,db as hn,dc as ca,bR as Ct,m as Wo,j as Si,k as la,dd as fa,aa as ua,I as Xo,cB as Ti,de as Ko,df as Yo,c7 as qo,bY as $o,G as kn,bW as Zo,bQ as Pn,dg as jo,dh as Qo,di as Jo,dj as es,dk as ts,dl as ns,dm as zn,c0 as Mt,dn as is,dp as rs,dq as as,dr as os,ds as da,c8 as ss,dt as ur,du as dr,dv as pr,dw as cs,dx as ls,c2 as fs,b as pa,bT as us,b_ as ds}from"./three.core-CDR1u_dA.js";function ha(){let e=null,n=!1,t=null,i=null;function r(a,o){t(a,o),i=e.requestAnimationFrame(r)}return{start:function(){n!==!0&&t!==null&&(i=e.requestAnimationFrame(r),n=!0)},stop:function(){e.cancelAnimationFrame(i),n=!1},setAnimationLoop:function(a){t=a},setContext:function(a){e=a}}}function ps(e){const n=new WeakMap;function t(s,l){const u=s.array,_=s.usage,p=u.byteLength,m=e.createBuffer();e.bindBuffer(l,m),e.bufferData(l,u,_),s.onUploadCallback();let S;if(u instanceof Float32Array)S=e.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)S=e.HALF_FLOAT;else if(u instanceof Uint16Array)s.isFloat16BufferAttribute?S=e.HALF_FLOAT:S=e.UNSIGNED_SHORT;else if(u instanceof Int16Array)S=e.SHORT;else if(u instanceof Uint32Array)S=e.UNSIGNED_INT;else if(u instanceof Int32Array)S=e.INT;else if(u instanceof Int8Array)S=e.BYTE;else if(u instanceof Uint8Array)S=e.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)S=e.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:m,type:S,bytesPerElement:u.BYTES_PER_ELEMENT,version:s.version,size:p}}function i(s,l,u){const _=l.array,p=l.updateRanges;if(e.bindBuffer(u,s),p.length===0)e.bufferSubData(u,0,_);else{p.sort((S,w)=>S.start-w.start);let m=0;for(let S=1;S<p.length;S++){const w=p[m],R=p[S];R.start<=w.start+w.count+1?w.count=Math.max(w.count,R.start+R.count-w.start):(++m,p[m]=R)}p.length=m+1;for(let S=0,w=p.length;S<w;S++){const R=p[S];e.bufferSubData(u,R.start*_.BYTES_PER_ELEMENT,_,R.start,R.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(s){return s.isInterleavedBufferAttribute&&(s=s.data),n.get(s)}function a(s){s.isInterleavedBufferAttribute&&(s=s.data);const l=n.get(s);l&&(e.deleteBuffer(l.buffer),n.delete(s))}function o(s,l){if(s.isInterleavedBufferAttribute&&(s=s.data),s.isGLBufferAttribute){const _=n.get(s);(!_||_.version<s.version)&&n.set(s,{buffer:s.buffer,type:s.type,bytesPerElement:s.elementSize,version:s.version});return}const u=n.get(s);if(u===void 0)n.set(s,t(s,l));else if(u.version<s.version){if(u.size!==s.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(u.buffer,s,l),u.version=s.version}}return{get:r,remove:a,update:o}}var hs=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ms=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,_s=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,gs=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,vs=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Es=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Ss=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Ts=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ms=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,xs=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,As=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Rs=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bs=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Cs=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Ls=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,ws=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Ps=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ds=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Us=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Is=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,ys=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Ns=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Os=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Fs=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Bs=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Hs=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Gs=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Vs=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ks=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,zs=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ws="gl_FragColor = linearToOutputTexel( gl_FragColor );",Xs=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Ks=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Ys=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,qs=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,$s=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Zs=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,js=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Qs=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Js=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ec=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,tc=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,nc=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,ic=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,rc=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,ac=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,oc=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,sc=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,cc=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lc=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,fc=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,uc=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,dc=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,pc=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,hc=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,mc=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,_c=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,gc=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,vc=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ec=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Sc=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Tc=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Mc=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,xc=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ac=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Rc=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,bc=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Cc=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Lc=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,wc=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Pc=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Dc=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Uc=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Ic=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,yc=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Nc=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Oc=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Fc=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Bc=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Hc=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Gc=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Vc=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,kc=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,zc=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Wc=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Xc=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Kc=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Yc=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,qc=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,$c=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Zc=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,jc=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Qc=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Jc=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,el=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,tl=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,nl=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,il=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,rl=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,al=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ol=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,sl=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,cl=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,ll=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,fl=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,ul=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,dl=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const pl=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,hl=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ml=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,_l=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gl=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,vl=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,El=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Sl=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Tl=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Ml=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,xl=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Al=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Rl=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,bl=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Cl=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Ll=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wl=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Pl=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Dl=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Ul=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Il=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,yl=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Nl=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ol=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fl=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Bl=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hl=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Gl=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Vl=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,kl=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,zl=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Wl=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Xl=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Kl=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ye={alphahash_fragment:hs,alphahash_pars_fragment:ms,alphamap_fragment:_s,alphamap_pars_fragment:gs,alphatest_fragment:vs,alphatest_pars_fragment:Es,aomap_fragment:Ss,aomap_pars_fragment:Ts,batching_pars_vertex:Ms,batching_vertex:xs,begin_vertex:As,beginnormal_vertex:Rs,bsdfs:bs,iridescence_fragment:Cs,bumpmap_pars_fragment:Ls,clipping_planes_fragment:ws,clipping_planes_pars_fragment:Ps,clipping_planes_pars_vertex:Ds,clipping_planes_vertex:Us,color_fragment:Is,color_pars_fragment:ys,color_pars_vertex:Ns,color_vertex:Os,common:Fs,cube_uv_reflection_fragment:Bs,defaultnormal_vertex:Hs,displacementmap_pars_vertex:Gs,displacementmap_vertex:Vs,emissivemap_fragment:ks,emissivemap_pars_fragment:zs,colorspace_fragment:Ws,colorspace_pars_fragment:Xs,envmap_fragment:Ks,envmap_common_pars_fragment:Ys,envmap_pars_fragment:qs,envmap_pars_vertex:$s,envmap_physical_pars_fragment:oc,envmap_vertex:Zs,fog_vertex:js,fog_pars_vertex:Qs,fog_fragment:Js,fog_pars_fragment:ec,gradientmap_pars_fragment:tc,lightmap_pars_fragment:nc,lights_lambert_fragment:ic,lights_lambert_pars_fragment:rc,lights_pars_begin:ac,lights_toon_fragment:sc,lights_toon_pars_fragment:cc,lights_phong_fragment:lc,lights_phong_pars_fragment:fc,lights_physical_fragment:uc,lights_physical_pars_fragment:dc,lights_fragment_begin:pc,lights_fragment_maps:hc,lights_fragment_end:mc,logdepthbuf_fragment:_c,logdepthbuf_pars_fragment:gc,logdepthbuf_pars_vertex:vc,logdepthbuf_vertex:Ec,map_fragment:Sc,map_pars_fragment:Tc,map_particle_fragment:Mc,map_particle_pars_fragment:xc,metalnessmap_fragment:Ac,metalnessmap_pars_fragment:Rc,morphinstance_vertex:bc,morphcolor_vertex:Cc,morphnormal_vertex:Lc,morphtarget_pars_vertex:wc,morphtarget_vertex:Pc,normal_fragment_begin:Dc,normal_fragment_maps:Uc,normal_pars_fragment:Ic,normal_pars_vertex:yc,normal_vertex:Nc,normalmap_pars_fragment:Oc,clearcoat_normal_fragment_begin:Fc,clearcoat_normal_fragment_maps:Bc,clearcoat_pars_fragment:Hc,iridescence_pars_fragment:Gc,opaque_fragment:Vc,packing:kc,premultiplied_alpha_fragment:zc,project_vertex:Wc,dithering_fragment:Xc,dithering_pars_fragment:Kc,roughnessmap_fragment:Yc,roughnessmap_pars_fragment:qc,shadowmap_pars_fragment:$c,shadowmap_pars_vertex:Zc,shadowmap_vertex:jc,shadowmask_pars_fragment:Qc,skinbase_vertex:Jc,skinning_pars_vertex:el,skinning_vertex:tl,skinnormal_vertex:nl,specularmap_fragment:il,specularmap_pars_fragment:rl,tonemapping_fragment:al,tonemapping_pars_fragment:ol,transmission_fragment:sl,transmission_pars_fragment:cl,uv_pars_fragment:ll,uv_pars_vertex:fl,uv_vertex:ul,worldpos_vertex:dl,background_vert:pl,background_frag:hl,backgroundCube_vert:ml,backgroundCube_frag:_l,cube_vert:gl,cube_frag:vl,depth_vert:El,depth_frag:Sl,distanceRGBA_vert:Tl,distanceRGBA_frag:Ml,equirect_vert:xl,equirect_frag:Al,linedashed_vert:Rl,linedashed_frag:bl,meshbasic_vert:Cl,meshbasic_frag:Ll,meshlambert_vert:wl,meshlambert_frag:Pl,meshmatcap_vert:Dl,meshmatcap_frag:Ul,meshnormal_vert:Il,meshnormal_frag:yl,meshphong_vert:Nl,meshphong_frag:Ol,meshphysical_vert:Fl,meshphysical_frag:Bl,meshtoon_vert:Hl,meshtoon_frag:Gl,points_vert:Vl,points_frag:kl,shadow_vert:zl,shadow_frag:Wl,sprite_vert:Xl,sprite_frag:Kl},ie={common:{diffuse:{value:new ke(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ve},alphaMap:{value:null},alphaMapTransform:{value:new Ve},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ve}},envmap:{envMap:{value:null},envMapRotation:{value:new Ve},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ve}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ve}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ve},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ve},normalScale:{value:new lt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ve},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ve}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ve}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ve}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ke(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ke(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ve},alphaTest:{value:0},uvTransform:{value:new Ve}},sprite:{diffuse:{value:new ke(16777215)},opacity:{value:1},center:{value:new lt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ve},alphaMap:{value:null},alphaMapTransform:{value:new Ve},alphaTest:{value:0}}},Rt={basic:{uniforms:dt([ie.common,ie.specularmap,ie.envmap,ie.aomap,ie.lightmap,ie.fog]),vertexShader:ye.meshbasic_vert,fragmentShader:ye.meshbasic_frag},lambert:{uniforms:dt([ie.common,ie.specularmap,ie.envmap,ie.aomap,ie.lightmap,ie.emissivemap,ie.bumpmap,ie.normalmap,ie.displacementmap,ie.fog,ie.lights,{emissive:{value:new ke(0)}}]),vertexShader:ye.meshlambert_vert,fragmentShader:ye.meshlambert_frag},phong:{uniforms:dt([ie.common,ie.specularmap,ie.envmap,ie.aomap,ie.lightmap,ie.emissivemap,ie.bumpmap,ie.normalmap,ie.displacementmap,ie.fog,ie.lights,{emissive:{value:new ke(0)},specular:{value:new ke(1118481)},shininess:{value:30}}]),vertexShader:ye.meshphong_vert,fragmentShader:ye.meshphong_frag},standard:{uniforms:dt([ie.common,ie.envmap,ie.aomap,ie.lightmap,ie.emissivemap,ie.bumpmap,ie.normalmap,ie.displacementmap,ie.roughnessmap,ie.metalnessmap,ie.fog,ie.lights,{emissive:{value:new ke(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ye.meshphysical_vert,fragmentShader:ye.meshphysical_frag},toon:{uniforms:dt([ie.common,ie.aomap,ie.lightmap,ie.emissivemap,ie.bumpmap,ie.normalmap,ie.displacementmap,ie.gradientmap,ie.fog,ie.lights,{emissive:{value:new ke(0)}}]),vertexShader:ye.meshtoon_vert,fragmentShader:ye.meshtoon_frag},matcap:{uniforms:dt([ie.common,ie.bumpmap,ie.normalmap,ie.displacementmap,ie.fog,{matcap:{value:null}}]),vertexShader:ye.meshmatcap_vert,fragmentShader:ye.meshmatcap_frag},points:{uniforms:dt([ie.points,ie.fog]),vertexShader:ye.points_vert,fragmentShader:ye.points_frag},dashed:{uniforms:dt([ie.common,ie.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ye.linedashed_vert,fragmentShader:ye.linedashed_frag},depth:{uniforms:dt([ie.common,ie.displacementmap]),vertexShader:ye.depth_vert,fragmentShader:ye.depth_frag},normal:{uniforms:dt([ie.common,ie.bumpmap,ie.normalmap,ie.displacementmap,{opacity:{value:1}}]),vertexShader:ye.meshnormal_vert,fragmentShader:ye.meshnormal_frag},sprite:{uniforms:dt([ie.sprite,ie.fog]),vertexShader:ye.sprite_vert,fragmentShader:ye.sprite_frag},background:{uniforms:{uvTransform:{value:new Ve},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ye.background_vert,fragmentShader:ye.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ve}},vertexShader:ye.backgroundCube_vert,fragmentShader:ye.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ye.cube_vert,fragmentShader:ye.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ye.equirect_vert,fragmentShader:ye.equirect_frag},distanceRGBA:{uniforms:dt([ie.common,ie.displacementmap,{referencePosition:{value:new Ne},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ye.distanceRGBA_vert,fragmentShader:ye.distanceRGBA_frag},shadow:{uniforms:dt([ie.lights,ie.fog,{color:{value:new ke(0)},opacity:{value:1}}]),vertexShader:ye.shadow_vert,fragmentShader:ye.shadow_frag}};Rt.physical={uniforms:dt([Rt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ve},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ve},clearcoatNormalScale:{value:new lt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ve},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ve},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ve},sheen:{value:0},sheenColor:{value:new ke(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ve},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ve},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ve},transmissionSamplerSize:{value:new lt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ve},attenuationDistance:{value:0},attenuationColor:{value:new ke(0)},specularColor:{value:new ke(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ve},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ve},anisotropyVector:{value:new lt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ve}}]),vertexShader:ye.meshphysical_vert,fragmentShader:ye.meshphysical_frag};const Sn={r:0,b:0,g:0},Ot=new ra,Yl=new Dt;function ql(e,n,t,i,r,a,o){const s=new ke(0);let l=a===!0?0:1,u,_,p=null,m=0,S=null;function w(A){let T=A.isScene===!0?A.background:null;return T&&T.isTexture&&(T=(A.backgroundBlurriness>0?t:n).get(T)),T}function R(A){let T=!1;const y=w(A);y===null?c(s,l):y&&y.isColor&&(c(y,1),T=!0);const b=e.xr.getEnvironmentBlendMode();b==="additive"?i.buffers.color.setClear(0,0,0,1,o):b==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(e.autoClear||T)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function d(A,T){const y=w(T);y&&(y.isCubeTexture||y.mapping===Un)?(_===void 0&&(_=new rt(new _i(1,1,1),new Yt({name:"BackgroundCubeMaterial",uniforms:cr(Rt.backgroundCube.uniforms),vertexShader:Rt.backgroundCube.vertexShader,fragmentShader:Rt.backgroundCube.fragmentShader,side:_t,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),_.geometry.deleteAttribute("normal"),_.geometry.deleteAttribute("uv"),_.onBeforeRender=function(b,I,z){this.matrixWorld.copyPosition(z.matrixWorld)},Object.defineProperty(_.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(_)),Ot.copy(T.backgroundRotation),Ot.x*=-1,Ot.y*=-1,Ot.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Ot.y*=-1,Ot.z*=-1),_.material.uniforms.envMap.value=y,_.material.uniforms.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,_.material.uniforms.backgroundBlurriness.value=T.backgroundBlurriness,_.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,_.material.uniforms.backgroundRotation.value.setFromMatrix4(Yl.makeRotationFromEuler(Ot)),_.material.toneMapped=nt.getTransfer(y.colorSpace)!==$e,(p!==y||m!==y.version||S!==e.toneMapping)&&(_.material.needsUpdate=!0,p=y,m=y.version,S=e.toneMapping),_.layers.enableAll(),A.unshift(_,_.geometry,_.material,0,0,null)):y&&y.isTexture&&(u===void 0&&(u=new rt(new Ei(2,2),new Yt({name:"BackgroundMaterial",uniforms:cr(Rt.background.uniforms),vertexShader:Rt.background.vertexShader,fragmentShader:Rt.background.fragmentShader,side:rn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute("normal"),Object.defineProperty(u.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(u)),u.material.uniforms.t2D.value=y,u.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,u.material.toneMapped=nt.getTransfer(y.colorSpace)!==$e,y.matrixAutoUpdate===!0&&y.updateMatrix(),u.material.uniforms.uvTransform.value.copy(y.matrix),(p!==y||m!==y.version||S!==e.toneMapping)&&(u.material.needsUpdate=!0,p=y,m=y.version,S=e.toneMapping),u.layers.enableAll(),A.unshift(u,u.geometry,u.material,0,0,null))}function c(A,T){A.getRGB(Sn,ia(e)),i.buffers.color.setClear(Sn.r,Sn.g,Sn.b,T,o)}function L(){_!==void 0&&(_.geometry.dispose(),_.material.dispose(),_=void 0),u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0)}return{getClearColor:function(){return s},setClearColor:function(A,T=1){s.set(A),l=T,c(s,l)},getClearAlpha:function(){return l},setClearAlpha:function(A){l=A,c(s,l)},render:R,addToRenderList:d,dispose:L}}function $l(e,n){const t=e.getParameter(e.MAX_VERTEX_ATTRIBS),i={},r=m(null);let a=r,o=!1;function s(g,P,B,X,F){let K=!1;const V=p(X,B,P);a!==V&&(a=V,u(a.object)),K=S(g,X,B,F),K&&w(g,X,B,F),F!==null&&n.update(F,e.ELEMENT_ARRAY_BUFFER),(K||o)&&(o=!1,T(g,P,B,X),F!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n.get(F).buffer))}function l(){return e.createVertexArray()}function u(g){return e.bindVertexArray(g)}function _(g){return e.deleteVertexArray(g)}function p(g,P,B){const X=B.wireframe===!0;let F=i[g.id];F===void 0&&(F={},i[g.id]=F);let K=F[P.id];K===void 0&&(K={},F[P.id]=K);let V=K[X];return V===void 0&&(V=m(l()),K[X]=V),V}function m(g){const P=[],B=[],X=[];for(let F=0;F<t;F++)P[F]=0,B[F]=0,X[F]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:B,attributeDivisors:X,object:g,attributes:{},index:null}}function S(g,P,B,X){const F=a.attributes,K=P.attributes;let V=0;const ee=B.getAttributes();for(const H in ee)if(ee[H].location>=0){const _e=F[H];let Re=K[H];if(Re===void 0&&(H==="instanceMatrix"&&g.instanceMatrix&&(Re=g.instanceMatrix),H==="instanceColor"&&g.instanceColor&&(Re=g.instanceColor)),_e===void 0||_e.attribute!==Re||Re&&_e.data!==Re.data)return!0;V++}return a.attributesNum!==V||a.index!==X}function w(g,P,B,X){const F={},K=P.attributes;let V=0;const ee=B.getAttributes();for(const H in ee)if(ee[H].location>=0){let _e=K[H];_e===void 0&&(H==="instanceMatrix"&&g.instanceMatrix&&(_e=g.instanceMatrix),H==="instanceColor"&&g.instanceColor&&(_e=g.instanceColor));const Re={};Re.attribute=_e,_e&&_e.data&&(Re.data=_e.data),F[H]=Re,V++}a.attributes=F,a.attributesNum=V,a.index=X}function R(){const g=a.newAttributes;for(let P=0,B=g.length;P<B;P++)g[P]=0}function d(g){c(g,0)}function c(g,P){const B=a.newAttributes,X=a.enabledAttributes,F=a.attributeDivisors;B[g]=1,X[g]===0&&(e.enableVertexAttribArray(g),X[g]=1),F[g]!==P&&(e.vertexAttribDivisor(g,P),F[g]=P)}function L(){const g=a.newAttributes,P=a.enabledAttributes;for(let B=0,X=P.length;B<X;B++)P[B]!==g[B]&&(e.disableVertexAttribArray(B),P[B]=0)}function A(g,P,B,X,F,K,V){V===!0?e.vertexAttribIPointer(g,P,B,F,K):e.vertexAttribPointer(g,P,B,X,F,K)}function T(g,P,B,X){R();const F=X.attributes,K=B.getAttributes(),V=P.defaultAttributeValues;for(const ee in K){const H=K[ee];if(H.location>=0){let ce=F[ee];if(ce===void 0&&(ee==="instanceMatrix"&&g.instanceMatrix&&(ce=g.instanceMatrix),ee==="instanceColor"&&g.instanceColor&&(ce=g.instanceColor)),ce!==void 0){const _e=ce.normalized,Re=ce.itemSize,De=n.get(ce);if(De===void 0)continue;const Ze=De.buffer,Ye=De.type,He=De.bytesPerElement,W=Ye===e.INT||Ye===e.UNSIGNED_INT||ce.gpuType===Qr;if(ce.isInterleavedBufferAttribute){const $=ce.data,fe=$.stride,Le=ce.offset;if($.isInstancedInterleavedBuffer){for(let Se=0;Se<H.locationSize;Se++)c(H.location+Se,$.meshPerAttribute);g.isInstancedMesh!==!0&&X._maxInstanceCount===void 0&&(X._maxInstanceCount=$.meshPerAttribute*$.count)}else for(let Se=0;Se<H.locationSize;Se++)d(H.location+Se);e.bindBuffer(e.ARRAY_BUFFER,Ze);for(let Se=0;Se<H.locationSize;Se++)A(H.location+Se,Re/H.locationSize,Ye,_e,fe*He,(Le+Re/H.locationSize*Se)*He,W)}else{if(ce.isInstancedBufferAttribute){for(let $=0;$<H.locationSize;$++)c(H.location+$,ce.meshPerAttribute);g.isInstancedMesh!==!0&&X._maxInstanceCount===void 0&&(X._maxInstanceCount=ce.meshPerAttribute*ce.count)}else for(let $=0;$<H.locationSize;$++)d(H.location+$);e.bindBuffer(e.ARRAY_BUFFER,Ze);for(let $=0;$<H.locationSize;$++)A(H.location+$,Re/H.locationSize,Ye,_e,Re*He,Re/H.locationSize*$*He,W)}}else if(V!==void 0){const _e=V[ee];if(_e!==void 0)switch(_e.length){case 2:e.vertexAttrib2fv(H.location,_e);break;case 3:e.vertexAttrib3fv(H.location,_e);break;case 4:e.vertexAttrib4fv(H.location,_e);break;default:e.vertexAttrib1fv(H.location,_e)}}}}L()}function y(){z();for(const g in i){const P=i[g];for(const B in P){const X=P[B];for(const F in X)_(X[F].object),delete X[F];delete P[B]}delete i[g]}}function b(g){if(i[g.id]===void 0)return;const P=i[g.id];for(const B in P){const X=P[B];for(const F in X)_(X[F].object),delete X[F];delete P[B]}delete i[g.id]}function I(g){for(const P in i){const B=i[P];if(B[g.id]===void 0)continue;const X=B[g.id];for(const F in X)_(X[F].object),delete X[F];delete B[g.id]}}function z(){v(),o=!0,a!==r&&(a=r,u(a.object))}function v(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:s,reset:z,resetDefaultState:v,dispose:y,releaseStatesOfGeometry:b,releaseStatesOfProgram:I,initAttributes:R,enableAttribute:d,disableUnusedAttributes:L}}function Zl(e,n,t){let i;function r(u){i=u}function a(u,_){e.drawArrays(i,u,_),t.update(_,i,1)}function o(u,_,p){p!==0&&(e.drawArraysInstanced(i,u,_,p),t.update(_,i,p))}function s(u,_,p){if(p===0)return;n.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,u,0,_,0,p);let S=0;for(let w=0;w<p;w++)S+=_[w];t.update(S,i,1)}function l(u,_,p,m){if(p===0)return;const S=n.get("WEBGL_multi_draw");if(S===null)for(let w=0;w<u.length;w++)o(u[w],_[w],m[w]);else{S.multiDrawArraysInstancedWEBGL(i,u,0,_,0,m,0,p);let w=0;for(let R=0;R<p;R++)w+=_[R]*m[R];t.update(w,i,1)}}this.setMode=r,this.render=a,this.renderInstances=o,this.renderMultiDraw=s,this.renderMultiDrawInstances=l}function jl(e,n,t,i){let r;function a(){if(r!==void 0)return r;if(n.has("EXT_texture_filter_anisotropic")===!0){const I=n.get("EXT_texture_filter_anisotropic");r=e.getParameter(I.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function o(I){return!(I!==wt&&i.convert(I)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT))}function s(I){const z=I===Dn&&(n.has("EXT_color_buffer_half_float")||n.has("EXT_color_buffer_float"));return!(I!==Kt&&i.convert(I)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&I!==kt&&!z)}function l(I){if(I==="highp"){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return"highp";I="mediump"}return I==="mediump"&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let u=t.precision!==void 0?t.precision:"highp";const _=l(u);_!==u&&(console.warn("THREE.WebGLRenderer:",u,"not supported, using",_,"instead."),u=_);const p=t.logarithmicDepthBuffer===!0,m=t.reversedDepthBuffer===!0&&n.has("EXT_clip_control"),S=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),w=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),R=e.getParameter(e.MAX_TEXTURE_SIZE),d=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),c=e.getParameter(e.MAX_VERTEX_ATTRIBS),L=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),A=e.getParameter(e.MAX_VARYING_VECTORS),T=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),y=w>0,b=e.getParameter(e.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:s,precision:u,logarithmicDepthBuffer:p,reversedDepthBuffer:m,maxTextures:S,maxVertexTextures:w,maxTextureSize:R,maxCubemapSize:d,maxAttributes:c,maxVertexUniforms:L,maxVaryings:A,maxFragmentUniforms:T,vertexTextures:y,maxSamples:b}}function Ql(e){const n=this;let t=null,i=0,r=!1,a=!1;const o=new io,s=new Ve,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(p,m){const S=p.length!==0||m||i!==0||r;return r=m,i=p.length,S},this.beginShadows=function(){a=!0,_(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(p,m){t=_(p,m,0)},this.setState=function(p,m,S){const w=p.clippingPlanes,R=p.clipIntersection,d=p.clipShadows,c=e.get(p);if(!r||w===null||w.length===0||a&&!d)a?_(null):u();else{const L=a?0:i,A=L*4;let T=c.clippingState||null;l.value=T,T=_(w,m,A,S);for(let y=0;y!==A;++y)T[y]=t[y];c.clippingState=T,this.numIntersection=R?this.numPlanes:0,this.numPlanes+=L}};function u(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),n.numPlanes=i,n.numIntersection=0}function _(p,m,S,w){const R=p!==null?p.length:0;let d=null;if(R!==0){if(d=l.value,w!==!0||d===null){const c=S+R*4,L=m.matrixWorldInverse;s.getNormalMatrix(L),(d===null||d.length<c)&&(d=new Float32Array(c));for(let A=0,T=S;A!==R;++A,T+=4)o.copy(p[A]).applyMatrix4(L,s),o.normal.toArray(d,T),d[T+3]=o.constant}l.value=d,l.needsUpdate=!0}return n.numPlanes=R,n.numIntersection=0,d}}function Jl(e){let n=new WeakMap;function t(o,s){return s===si?o.mapping=mn:s===ci&&(o.mapping=an),o}function i(o){if(o&&o.isTexture){const s=o.mapping;if(s===si||s===ci)if(n.has(o)){const l=n.get(o).texture;return t(l,o.mapping)}else{const l=o.image;if(l&&l.height>0){const u=new Eo(l.height);return u.fromEquirectangularTexture(e,o),n.set(o,u),o.addEventListener("dispose",r),t(u.texture,o.mapping)}else return null}}return o}function r(o){const s=o.target;s.removeEventListener("dispose",r);const l=n.get(s);l!==void 0&&(n.delete(s),l.dispose())}function a(){n=new WeakMap}return{get:i,dispose:a}}const Jt=4,hr=[.125,.215,.35,.446,.526,.582],Gt=20,Wn=new mi,mr=new ke;let Xn=null,Kn=0,Yn=0,qn=!1;const Ht=(1+Math.sqrt(5))/2,$t=1/Ht,_r=[new Ne(-Ht,$t,0),new Ne(Ht,$t,0),new Ne(-$t,0,Ht),new Ne($t,0,Ht),new Ne(0,Ht,-$t),new Ne(0,Ht,$t),new Ne(-1,1,-1),new Ne(1,1,-1),new Ne(-1,1,1),new Ne(1,1,1)],ef=new Ne;class ui{constructor(n){this._renderer=n,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(n,t=0,i=.1,r=100,a={}){const{size:o=256,position:s=ef}=a;Xn=this._renderer.getRenderTarget(),Kn=this._renderer.getActiveCubeFace(),Yn=this._renderer.getActiveMipmapLevel(),qn=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(n,i,r,l,s),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(n,t=null){return this._fromTexture(n,t)}fromCubemap(n,t=null){return this._fromTexture(n,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Er(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=vr(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(n){this._lodMax=Math.floor(Math.log2(n)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let n=0;n<this._lodPlanes.length;n++)this._lodPlanes[n].dispose()}_cleanup(n){this._renderer.setRenderTarget(Xn,Kn,Yn),this._renderer.xr.enabled=qn,n.scissorTest=!1,Tn(n,0,0,n.width,n.height)}_fromTexture(n,t){n.mapping===mn||n.mapping===an?this._setSize(n.image.length===0?16:n.image[0].width||n.image[0].image.width):this._setSize(n.image.width/4),Xn=this._renderer.getRenderTarget(),Kn=this._renderer.getActiveCubeFace(),Yn=this._renderer.getActiveMipmapLevel(),qn=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=t||this._allocateTargets();return this._textureToCubeUV(n,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const n=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:Pt,minFilter:Pt,generateMipmaps:!1,type:Dn,format:wt,colorSpace:gt,depthBuffer:!1},r=gr(n,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==n||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=gr(n,t,i);const{_lodMax:a}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=tf(a)),this._blurMaterial=nf(a,n,t)}return r}_compileMaterial(n){const t=new rt(this._lodPlanes[0],n);this._renderer.compile(t,Wn)}_sceneToCubeUV(n,t,i,r,a){const l=new pn(90,1,t,i),u=[1,-1,1,1,1,1],_=[1,1,1,-1,-1,-1],p=this._renderer,m=p.autoClear,S=p.toneMapping;p.getClearColor(mr),p.toneMapping=It,p.autoClear=!1,p.state.buffers.depth.getReversed()&&(p.setRenderTarget(r),p.clearDepth(),p.setRenderTarget(null));const R=new Qt({name:"PMREM.Background",side:_t,depthWrite:!1,depthTest:!1}),d=new rt(new _i,R);let c=!1;const L=n.background;L?L.isColor&&(R.color.copy(L),n.background=null,c=!0):(R.color.copy(mr),c=!0);for(let A=0;A<6;A++){const T=A%3;T===0?(l.up.set(0,u[A],0),l.position.set(a.x,a.y,a.z),l.lookAt(a.x+_[A],a.y,a.z)):T===1?(l.up.set(0,0,u[A]),l.position.set(a.x,a.y,a.z),l.lookAt(a.x,a.y+_[A],a.z)):(l.up.set(0,u[A],0),l.position.set(a.x,a.y,a.z),l.lookAt(a.x,a.y,a.z+_[A]));const y=this._cubeSize;Tn(r,T*y,A>2?y:0,y,y),p.setRenderTarget(r),c&&p.render(d,l),p.render(n,l)}d.geometry.dispose(),d.material.dispose(),p.toneMapping=S,p.autoClear=m,n.background=L}_textureToCubeUV(n,t){const i=this._renderer,r=n.mapping===mn||n.mapping===an;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Er()),this._cubemapMaterial.uniforms.flipEnvMap.value=n.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=vr());const a=r?this._cubemapMaterial:this._equirectMaterial,o=new rt(this._lodPlanes[0],a),s=a.uniforms;s.envMap.value=n;const l=this._cubeSize;Tn(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(o,Wn)}_applyPMREM(n){const t=this._renderer,i=t.autoClear;t.autoClear=!1;const r=this._lodPlanes.length;for(let a=1;a<r;a++){const o=Math.sqrt(this._sigmas[a]*this._sigmas[a]-this._sigmas[a-1]*this._sigmas[a-1]),s=_r[(r-a-1)%_r.length];this._blur(n,a-1,a,o,s)}t.autoClear=i}_blur(n,t,i,r,a){const o=this._pingPongRenderTarget;this._halfBlur(n,o,t,i,r,"latitudinal",a),this._halfBlur(o,n,i,i,r,"longitudinal",a)}_halfBlur(n,t,i,r,a,o,s){const l=this._renderer,u=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const _=3,p=new rt(this._lodPlanes[r],u),m=u.uniforms,S=this._sizeLods[i]-1,w=isFinite(a)?Math.PI/(2*S):2*Math.PI/(2*Gt-1),R=a/w,d=isFinite(a)?1+Math.floor(_*R):Gt;d>Gt&&console.warn(`sigmaRadians, ${a}, is too large and will clip, as it requested ${d} samples when the maximum is set to ${Gt}`);const c=[];let L=0;for(let I=0;I<Gt;++I){const z=I/R,v=Math.exp(-z*z/2);c.push(v),I===0?L+=v:I<d&&(L+=2*v)}for(let I=0;I<c.length;I++)c[I]=c[I]/L;m.envMap.value=n.texture,m.samples.value=d,m.weights.value=c,m.latitudinal.value=o==="latitudinal",s&&(m.poleAxis.value=s);const{_lodMax:A}=this;m.dTheta.value=w,m.mipInt.value=A-i;const T=this._sizeLods[r],y=3*T*(r>A-Jt?r-A+Jt:0),b=4*(this._cubeSize-T);Tn(t,y,b,3*T,2*T),l.setRenderTarget(t),l.render(p,Wn)}}function tf(e){const n=[],t=[],i=[];let r=e;const a=e-Jt+1+hr.length;for(let o=0;o<a;o++){const s=Math.pow(2,r);t.push(s);let l=1/s;o>e-Jt?l=hr[o-e+Jt-1]:o===0&&(l=0),i.push(l);const u=1/(s-2),_=-u,p=1+u,m=[_,_,p,_,p,p,_,_,p,p,_,p],S=6,w=6,R=3,d=2,c=1,L=new Float32Array(R*w*S),A=new Float32Array(d*w*S),T=new Float32Array(c*w*S);for(let b=0;b<S;b++){const I=b%3*2/3-1,z=b>2?0:-1,v=[I,z,0,I+2/3,z,0,I+2/3,z+1,0,I,z,0,I+2/3,z+1,0,I,z+1,0];L.set(v,R*w*b),A.set(m,d*w*b);const g=[b,b,b,b,b,b];T.set(g,c*w*b)}const y=new vi;y.setAttribute("position",new Wt(L,R)),y.setAttribute("uv",new Wt(A,d)),y.setAttribute("faceIndex",new Wt(T,c)),n.push(y),r>Jt&&r--}return{lodPlanes:n,sizeLods:t,sigmas:i}}function gr(e,n,t){const i=new nn(e,n,t);return i.texture.mapping=Un,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Tn(e,n,t,i,r){e.viewport.set(n,t,i,r),e.scissor.set(n,t,i,r)}function nf(e,n,t){const i=new Float32Array(Gt),r=new Ne(0,1,0);return new Yt({name:"SphericalGaussianBlur",defines:{n:Gt,CUBEUV_TEXEL_WIDTH:1/n,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:Mi(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:zt,depthTest:!1,depthWrite:!1})}function vr(){return new Yt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Mi(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:zt,depthTest:!1,depthWrite:!1})}function Er(){return new Yt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Mi(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:zt,depthTest:!1,depthWrite:!1})}function Mi(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function rf(e){let n=new WeakMap,t=null;function i(s){if(s&&s.isTexture){const l=s.mapping,u=l===si||l===ci,_=l===mn||l===an;if(u||_){let p=n.get(s);const m=p!==void 0?p.texture.pmremVersion:0;if(s.isRenderTargetTexture&&s.pmremVersion!==m)return t===null&&(t=new ui(e)),p=u?t.fromEquirectangular(s,p):t.fromCubemap(s,p),p.texture.pmremVersion=s.pmremVersion,n.set(s,p),p.texture;if(p!==void 0)return p.texture;{const S=s.image;return u&&S&&S.height>0||_&&S&&r(S)?(t===null&&(t=new ui(e)),p=u?t.fromEquirectangular(s):t.fromCubemap(s),p.texture.pmremVersion=s.pmremVersion,n.set(s,p),s.addEventListener("dispose",a),p.texture):null}}}return s}function r(s){let l=0;const u=6;for(let _=0;_<u;_++)s[_]!==void 0&&l++;return l===u}function a(s){const l=s.target;l.removeEventListener("dispose",a);const u=n.get(l);u!==void 0&&(n.delete(l),u.dispose())}function o(){n=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:o}}function af(e){const n={};function t(i){if(n[i]!==void 0)return n[i];let r;switch(i){case"WEBGL_depth_texture":r=e.getExtension("WEBGL_depth_texture")||e.getExtension("MOZ_WEBGL_depth_texture")||e.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=e.getExtension("EXT_texture_filter_anisotropic")||e.getExtension("MOZ_EXT_texture_filter_anisotropic")||e.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=e.getExtension("WEBGL_compressed_texture_s3tc")||e.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||e.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=e.getExtension("WEBGL_compressed_texture_pvrtc")||e.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=e.getExtension(i)}return n[i]=r,r}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const r=t(i);return r===null&&Jn("THREE.WebGLRenderer: "+i+" extension not supported."),r}}}function of(e,n,t,i){const r={},a=new WeakMap;function o(p){const m=p.target;m.index!==null&&n.remove(m.index);for(const w in m.attributes)n.remove(m.attributes[w]);m.removeEventListener("dispose",o),delete r[m.id];const S=a.get(m);S&&(n.remove(S),a.delete(m)),i.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,t.memory.geometries--}function s(p,m){return r[m.id]===!0||(m.addEventListener("dispose",o),r[m.id]=!0,t.memory.geometries++),m}function l(p){const m=p.attributes;for(const S in m)n.update(m[S],e.ARRAY_BUFFER)}function u(p){const m=[],S=p.index,w=p.attributes.position;let R=0;if(S!==null){const L=S.array;R=S.version;for(let A=0,T=L.length;A<T;A+=3){const y=L[A+0],b=L[A+1],I=L[A+2];m.push(y,b,b,I,I,y)}}else if(w!==void 0){const L=w.array;R=w.version;for(let A=0,T=L.length/3-1;A<T;A+=3){const y=A+0,b=A+1,I=A+2;m.push(y,b,b,I,I,y)}}else return;const d=new(Ro(m)?xo:Ao)(m,1);d.version=R;const c=a.get(p);c&&n.remove(c),a.set(p,d)}function _(p){const m=a.get(p);if(m){const S=p.index;S!==null&&m.version<S.version&&u(p)}else u(p);return a.get(p)}return{get:s,update:l,getWireframeAttribute:_}}function sf(e,n,t){let i;function r(m){i=m}let a,o;function s(m){a=m.type,o=m.bytesPerElement}function l(m,S){e.drawElements(i,S,a,m*o),t.update(S,i,1)}function u(m,S,w){w!==0&&(e.drawElementsInstanced(i,S,a,m*o,w),t.update(S,i,w))}function _(m,S,w){if(w===0)return;n.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,S,0,a,m,0,w);let d=0;for(let c=0;c<w;c++)d+=S[c];t.update(d,i,1)}function p(m,S,w,R){if(w===0)return;const d=n.get("WEBGL_multi_draw");if(d===null)for(let c=0;c<m.length;c++)u(m[c]/o,S[c],R[c]);else{d.multiDrawElementsInstancedWEBGL(i,S,0,a,m,0,R,0,w);let c=0;for(let L=0;L<w;L++)c+=S[L]*R[L];t.update(c,i,1)}}this.setMode=r,this.setIndex=s,this.render=l,this.renderInstances=u,this.renderMultiDraw=_,this.renderMultiDrawInstances=p}function cf(e){const n={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(a,o,s){switch(t.calls++,o){case e.TRIANGLES:t.triangles+=s*(a/3);break;case e.LINES:t.lines+=s*(a/2);break;case e.LINE_STRIP:t.lines+=s*(a-1);break;case e.LINE_LOOP:t.lines+=s*a;break;case e.POINTS:t.points+=s*a;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:n,render:t,programs:null,autoReset:!0,reset:r,update:i}}function lf(e,n,t){const i=new WeakMap,r=new pt;function a(o,s,l){const u=o.morphTargetInfluences,_=s.morphAttributes.position||s.morphAttributes.normal||s.morphAttributes.color,p=_!==void 0?_.length:0;let m=i.get(s);if(m===void 0||m.count!==p){let v=function(){I.dispose(),i.delete(s),s.removeEventListener("dispose",v)};m!==void 0&&m.texture.dispose();const S=s.morphAttributes.position!==void 0,w=s.morphAttributes.normal!==void 0,R=s.morphAttributes.color!==void 0,d=s.morphAttributes.position||[],c=s.morphAttributes.normal||[],L=s.morphAttributes.color||[];let A=0;S===!0&&(A=1),w===!0&&(A=2),R===!0&&(A=3);let T=s.attributes.position.count*A,y=1;T>n.maxTextureSize&&(y=Math.ceil(T/n.maxTextureSize),T=n.maxTextureSize);const b=new Float32Array(T*y*4*p),I=new na(b,T,y,p);I.type=kt,I.needsUpdate=!0;const z=A*4;for(let g=0;g<p;g++){const P=d[g],B=c[g],X=L[g],F=T*y*4*g;for(let K=0;K<P.count;K++){const V=K*z;S===!0&&(r.fromBufferAttribute(P,K),b[F+V+0]=r.x,b[F+V+1]=r.y,b[F+V+2]=r.z,b[F+V+3]=0),w===!0&&(r.fromBufferAttribute(B,K),b[F+V+4]=r.x,b[F+V+5]=r.y,b[F+V+6]=r.z,b[F+V+7]=0),R===!0&&(r.fromBufferAttribute(X,K),b[F+V+8]=r.x,b[F+V+9]=r.y,b[F+V+10]=r.z,b[F+V+11]=X.itemSize===4?r.w:1)}}m={count:p,texture:I,size:new lt(T,y)},i.set(s,m),s.addEventListener("dispose",v)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(e,"morphTexture",o.morphTexture,t);else{let S=0;for(let R=0;R<u.length;R++)S+=u[R];const w=s.morphTargetsRelative?1:1-S;l.getUniforms().setValue(e,"morphTargetBaseInfluence",w),l.getUniforms().setValue(e,"morphTargetInfluences",u)}l.getUniforms().setValue(e,"morphTargetsTexture",m.texture,t),l.getUniforms().setValue(e,"morphTargetsTextureSize",m.size)}return{update:a}}function ff(e,n,t,i){let r=new WeakMap;function a(l){const u=i.render.frame,_=l.geometry,p=n.get(l,_);if(r.get(p)!==u&&(n.update(p),r.set(p,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",s)===!1&&l.addEventListener("dispose",s),r.get(l)!==u&&(t.update(l.instanceMatrix,e.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,e.ARRAY_BUFFER),r.set(l,u))),l.isSkinnedMesh){const m=l.skeleton;r.get(m)!==u&&(m.update(),r.set(m,u))}return p}function o(){r=new WeakMap}function s(l){const u=l.target;u.removeEventListener("dispose",s),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:a,dispose:o}}const ma=new li,Sr=new zr(1,1),_a=new na,ga=new No,va=new yo,Tr=[],Mr=[],xr=new Float32Array(16),Ar=new Float32Array(9),Rr=new Float32Array(4);function on(e,n,t){const i=e[0];if(i<=0||i>0)return e;const r=n*t;let a=Tr[r];if(a===void 0&&(a=new Float32Array(r),Tr[r]=a),n!==0){i.toArray(a,0);for(let o=1,s=0;o!==n;++o)s+=t,e[o].toArray(a,s)}return a}function at(e,n){if(e.length!==n.length)return!1;for(let t=0,i=e.length;t<i;t++)if(e[t]!==n[t])return!1;return!0}function ot(e,n){for(let t=0,i=n.length;t<i;t++)e[t]=n[t]}function In(e,n){let t=Mr[n];t===void 0&&(t=new Int32Array(n),Mr[n]=t);for(let i=0;i!==n;++i)t[i]=e.allocateTextureUnit();return t}function uf(e,n){const t=this.cache;t[0]!==n&&(e.uniform1f(this.addr,n),t[0]=n)}function df(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2f(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(at(t,n))return;e.uniform2fv(this.addr,n),ot(t,n)}}function pf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3f(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else if(n.r!==void 0)(t[0]!==n.r||t[1]!==n.g||t[2]!==n.b)&&(e.uniform3f(this.addr,n.r,n.g,n.b),t[0]=n.r,t[1]=n.g,t[2]=n.b);else{if(at(t,n))return;e.uniform3fv(this.addr,n),ot(t,n)}}function hf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4f(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(at(t,n))return;e.uniform4fv(this.addr,n),ot(t,n)}}function mf(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(at(t,n))return;e.uniformMatrix2fv(this.addr,!1,n),ot(t,n)}else{if(at(t,i))return;Rr.set(i),e.uniformMatrix2fv(this.addr,!1,Rr),ot(t,i)}}function _f(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(at(t,n))return;e.uniformMatrix3fv(this.addr,!1,n),ot(t,n)}else{if(at(t,i))return;Ar.set(i),e.uniformMatrix3fv(this.addr,!1,Ar),ot(t,i)}}function gf(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(at(t,n))return;e.uniformMatrix4fv(this.addr,!1,n),ot(t,n)}else{if(at(t,i))return;xr.set(i),e.uniformMatrix4fv(this.addr,!1,xr),ot(t,i)}}function vf(e,n){const t=this.cache;t[0]!==n&&(e.uniform1i(this.addr,n),t[0]=n)}function Ef(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2i(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(at(t,n))return;e.uniform2iv(this.addr,n),ot(t,n)}}function Sf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3i(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else{if(at(t,n))return;e.uniform3iv(this.addr,n),ot(t,n)}}function Tf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4i(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(at(t,n))return;e.uniform4iv(this.addr,n),ot(t,n)}}function Mf(e,n){const t=this.cache;t[0]!==n&&(e.uniform1ui(this.addr,n),t[0]=n)}function xf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2ui(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(at(t,n))return;e.uniform2uiv(this.addr,n),ot(t,n)}}function Af(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3ui(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else{if(at(t,n))return;e.uniform3uiv(this.addr,n),ot(t,n)}}function Rf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4ui(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(at(t,n))return;e.uniform4uiv(this.addr,n),ot(t,n)}}function bf(e,n,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r);let a;this.type===e.SAMPLER_2D_SHADOW?(Sr.compareFunction=Yr,a=Sr):a=ma,t.setTexture2D(n||a,r)}function Cf(e,n,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r),t.setTexture3D(n||ga,r)}function Lf(e,n,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r),t.setTextureCube(n||va,r)}function wf(e,n,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(e.uniform1i(this.addr,r),i[0]=r),t.setTexture2DArray(n||_a,r)}function Pf(e){switch(e){case 5126:return uf;case 35664:return df;case 35665:return pf;case 35666:return hf;case 35674:return mf;case 35675:return _f;case 35676:return gf;case 5124:case 35670:return vf;case 35667:case 35671:return Ef;case 35668:case 35672:return Sf;case 35669:case 35673:return Tf;case 5125:return Mf;case 36294:return xf;case 36295:return Af;case 36296:return Rf;case 35678:case 36198:case 36298:case 36306:case 35682:return bf;case 35679:case 36299:case 36307:return Cf;case 35680:case 36300:case 36308:case 36293:return Lf;case 36289:case 36303:case 36311:case 36292:return wf}}function Df(e,n){e.uniform1fv(this.addr,n)}function Uf(e,n){const t=on(n,this.size,2);e.uniform2fv(this.addr,t)}function If(e,n){const t=on(n,this.size,3);e.uniform3fv(this.addr,t)}function yf(e,n){const t=on(n,this.size,4);e.uniform4fv(this.addr,t)}function Nf(e,n){const t=on(n,this.size,4);e.uniformMatrix2fv(this.addr,!1,t)}function Of(e,n){const t=on(n,this.size,9);e.uniformMatrix3fv(this.addr,!1,t)}function Ff(e,n){const t=on(n,this.size,16);e.uniformMatrix4fv(this.addr,!1,t)}function Bf(e,n){e.uniform1iv(this.addr,n)}function Hf(e,n){e.uniform2iv(this.addr,n)}function Gf(e,n){e.uniform3iv(this.addr,n)}function Vf(e,n){e.uniform4iv(this.addr,n)}function kf(e,n){e.uniform1uiv(this.addr,n)}function zf(e,n){e.uniform2uiv(this.addr,n)}function Wf(e,n){e.uniform3uiv(this.addr,n)}function Xf(e,n){e.uniform4uiv(this.addr,n)}function Kf(e,n,t){const i=this.cache,r=n.length,a=In(t,r);at(i,a)||(e.uniform1iv(this.addr,a),ot(i,a));for(let o=0;o!==r;++o)t.setTexture2D(n[o]||ma,a[o])}function Yf(e,n,t){const i=this.cache,r=n.length,a=In(t,r);at(i,a)||(e.uniform1iv(this.addr,a),ot(i,a));for(let o=0;o!==r;++o)t.setTexture3D(n[o]||ga,a[o])}function qf(e,n,t){const i=this.cache,r=n.length,a=In(t,r);at(i,a)||(e.uniform1iv(this.addr,a),ot(i,a));for(let o=0;o!==r;++o)t.setTextureCube(n[o]||va,a[o])}function $f(e,n,t){const i=this.cache,r=n.length,a=In(t,r);at(i,a)||(e.uniform1iv(this.addr,a),ot(i,a));for(let o=0;o!==r;++o)t.setTexture2DArray(n[o]||_a,a[o])}function Zf(e){switch(e){case 5126:return Df;case 35664:return Uf;case 35665:return If;case 35666:return yf;case 35674:return Nf;case 35675:return Of;case 35676:return Ff;case 5124:case 35670:return Bf;case 35667:case 35671:return Hf;case 35668:case 35672:return Gf;case 35669:case 35673:return Vf;case 5125:return kf;case 36294:return zf;case 36295:return Wf;case 36296:return Xf;case 35678:case 36198:case 36298:case 36306:case 35682:return Kf;case 35679:case 36299:case 36307:return Yf;case 35680:case 36300:case 36308:case 36293:return qf;case 36289:case 36303:case 36311:case 36292:return $f}}class jf{constructor(n,t,i){this.id=n,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Pf(t.type)}}class Qf{constructor(n,t,i){this.id=n,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Zf(t.type)}}class Jf{constructor(n){this.id=n,this.seq=[],this.map={}}setValue(n,t,i){const r=this.seq;for(let a=0,o=r.length;a!==o;++a){const s=r[a];s.setValue(n,t[s.id],i)}}}const $n=/(\w+)(\])?(\[|\.)?/g;function br(e,n){e.seq.push(n),e.map[n.id]=n}function eu(e,n,t){const i=e.name,r=i.length;for($n.lastIndex=0;;){const a=$n.exec(i),o=$n.lastIndex;let s=a[1];const l=a[2]==="]",u=a[3];if(l&&(s=s|0),u===void 0||u==="["&&o+2===r){br(t,u===void 0?new jf(s,e,n):new Qf(s,e,n));break}else{let p=t.map[s];p===void 0&&(p=new Jf(s),br(t,p)),t=p}}}class Rn{constructor(n,t){this.seq=[],this.map={};const i=n.getProgramParameter(t,n.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){const a=n.getActiveUniform(t,r),o=n.getUniformLocation(t,a.name);eu(a,o,this)}}setValue(n,t,i,r){const a=this.map[t];a!==void 0&&a.setValue(n,i,r)}setOptional(n,t,i){const r=t[i];r!==void 0&&this.setValue(n,i,r)}static upload(n,t,i,r){for(let a=0,o=t.length;a!==o;++a){const s=t[a],l=i[s.id];l.needsUpdate!==!1&&s.setValue(n,l.value,r)}}static seqWithValue(n,t){const i=[];for(let r=0,a=n.length;r!==a;++r){const o=n[r];o.id in t&&i.push(o)}return i}}function Cr(e,n,t){const i=e.createShader(n);return e.shaderSource(i,t),e.compileShader(i),i}const tu=37297;let nu=0;function iu(e,n){const t=e.split(`
`),i=[],r=Math.max(n-6,0),a=Math.min(n+6,t.length);for(let o=r;o<a;o++){const s=o+1;i.push(`${s===n?">":" "} ${s}: ${t[o]}`)}return i.join(`
`)}const Lr=new Ve;function ru(e){nt._getMatrix(Lr,nt.workingColorSpace,e);const n=`mat3( ${Lr.elements.map(t=>t.toFixed(4))} )`;switch(nt.getTransfer(e)){case aa:return[n,"LinearTransferOETF"];case $e:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",e),[n,"LinearTransferOETF"]}}function wr(e,n,t){const i=e.getShaderParameter(n,e.COMPILE_STATUS),a=(e.getShaderInfoLog(n)||"").trim();if(i&&a==="")return"";const o=/ERROR: 0:(\d+)/.exec(a);if(o){const s=parseInt(o[1]);return t.toUpperCase()+`

`+a+`

`+iu(e.getShaderSource(n),s)}else return a}function au(e,n){const t=ru(n);return[`vec4 ${e}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function ou(e,n){let t;switch(n){case Io:t="Linear";break;case Uo:t="Reinhard";break;case Do:t="Cineon";break;case Po:t="ACESFilmic";break;case wo:t="AgX";break;case oa:t="Neutral";break;case Lo:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",n),t="Linear"}return"vec3 "+e+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Mn=new Ne;function su(){nt.getLuminanceCoefficients(Mn);const e=Mn.x.toFixed(4),n=Mn.y.toFixed(4),t=Mn.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${e}, ${n}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function cu(e){return[e.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",e.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(dn).join(`
`)}function lu(e){const n=[];for(const t in e){const i=e[t];i!==!1&&n.push("#define "+t+" "+i)}return n.join(`
`)}function fu(e,n){const t={},i=e.getProgramParameter(n,e.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){const a=e.getActiveAttrib(n,r),o=a.name;let s=1;a.type===e.FLOAT_MAT2&&(s=2),a.type===e.FLOAT_MAT3&&(s=3),a.type===e.FLOAT_MAT4&&(s=4),t[o]={type:a.type,location:e.getAttribLocation(n,o),locationSize:s}}return t}function dn(e){return e!==""}function Pr(e,n){const t=n.numSpotLightShadows+n.numSpotLightMaps-n.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,n.numDirLights).replace(/NUM_SPOT_LIGHTS/g,n.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,n.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,n.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,n.numPointLights).replace(/NUM_HEMI_LIGHTS/g,n.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,n.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,n.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,n.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,n.numPointLightShadows)}function Dr(e,n){return e.replace(/NUM_CLIPPING_PLANES/g,n.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,n.numClippingPlanes-n.numClipIntersection)}const uu=/^[ \t]*#include +<([\w\d./]+)>/gm;function di(e){return e.replace(uu,pu)}const du=new Map;function pu(e,n){let t=ye[n];if(t===void 0){const i=du.get(n);if(i!==void 0)t=ye[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',n,i);else throw new Error("Can not resolve #include <"+n+">")}return di(t)}const hu=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ur(e){return e.replace(hu,mu)}function mu(e,n,t,i){let r="";for(let a=parseInt(n);a<parseInt(t);a++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+a+" ]").replace(/UNROLLED_LOOP_INDEX/g,a);return r}function Ir(e){let n=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision==="highp"?n+=`
#define HIGH_PRECISION`:e.precision==="mediump"?n+=`
#define MEDIUM_PRECISION`:e.precision==="lowp"&&(n+=`
#define LOW_PRECISION`),n}function _u(e){let n="SHADOWMAP_TYPE_BASIC";return e.shadowMapType===qr?n="SHADOWMAP_TYPE_PCF":e.shadowMapType===Co?n="SHADOWMAP_TYPE_PCF_SOFT":e.shadowMapType===xt&&(n="SHADOWMAP_TYPE_VSM"),n}function gu(e){let n="ENVMAP_TYPE_CUBE";if(e.envMap)switch(e.envMapMode){case mn:case an:n="ENVMAP_TYPE_CUBE";break;case Un:n="ENVMAP_TYPE_CUBE_UV";break}return n}function vu(e){let n="ENVMAP_MODE_REFLECTION";return e.envMap&&e.envMapMode===an&&(n="ENVMAP_MODE_REFRACTION"),n}function Eu(e){let n="ENVMAP_BLENDING_NONE";if(e.envMap)switch(e.combine){case Ho:n="ENVMAP_BLENDING_MULTIPLY";break;case Bo:n="ENVMAP_BLENDING_MIX";break;case Fo:n="ENVMAP_BLENDING_ADD";break}return n}function Su(e){const n=e.envMapCubeUVHeight;if(n===null)return null;const t=Math.log2(n)-2,i=1/n;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function Tu(e,n,t,i){const r=e.getContext(),a=t.defines;let o=t.vertexShader,s=t.fragmentShader;const l=_u(t),u=gu(t),_=vu(t),p=Eu(t),m=Su(t),S=cu(t),w=lu(a),R=r.createProgram();let d,c,L=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,w].filter(dn).join(`
`),d.length>0&&(d+=`
`),c=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,w].filter(dn).join(`
`),c.length>0&&(c+=`
`)):(d=[Ir(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,w,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+_:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(dn).join(`
`),c=[Ir(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,w,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.envMap?"#define "+_:"",t.envMap?"#define "+p:"",m?"#define CUBEUV_TEXEL_WIDTH "+m.texelWidth:"",m?"#define CUBEUV_TEXEL_HEIGHT "+m.texelHeight:"",m?"#define CUBEUV_MAX_MIP "+m.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==It?"#define TONE_MAPPING":"",t.toneMapping!==It?ye.tonemapping_pars_fragment:"",t.toneMapping!==It?ou("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ye.colorspace_pars_fragment,au("linearToOutputTexel",t.outputColorSpace),su(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(dn).join(`
`)),o=di(o),o=Pr(o,t),o=Dr(o,t),s=di(s),s=Pr(s,t),s=Dr(s,t),o=Ur(o),s=Ur(s),t.isRawShaderMaterial!==!0&&(L=`#version 300 es
`,d=[S,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+d,c=["#define varying in",t.glslVersion===fr?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===fr?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+c);const A=L+d+o,T=L+c+s,y=Cr(r,r.VERTEX_SHADER,A),b=Cr(r,r.FRAGMENT_SHADER,T);r.attachShader(R,y),r.attachShader(R,b),t.index0AttributeName!==void 0?r.bindAttribLocation(R,0,t.index0AttributeName):t.morphTargets===!0&&r.bindAttribLocation(R,0,"position"),r.linkProgram(R);function I(P){if(e.debug.checkShaderErrors){const B=r.getProgramInfoLog(R)||"",X=r.getShaderInfoLog(y)||"",F=r.getShaderInfoLog(b)||"",K=B.trim(),V=X.trim(),ee=F.trim();let H=!0,ce=!0;if(r.getProgramParameter(R,r.LINK_STATUS)===!1)if(H=!1,typeof e.debug.onShaderError=="function")e.debug.onShaderError(r,R,y,b);else{const _e=wr(r,y,"vertex"),Re=wr(r,b,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(R,r.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+K+`
`+_e+`
`+Re)}else K!==""?console.warn("THREE.WebGLProgram: Program Info Log:",K):(V===""||ee==="")&&(ce=!1);ce&&(P.diagnostics={runnable:H,programLog:K,vertexShader:{log:V,prefix:d},fragmentShader:{log:ee,prefix:c}})}r.deleteShader(y),r.deleteShader(b),z=new Rn(r,R),v=fu(r,R)}let z;this.getUniforms=function(){return z===void 0&&I(this),z};let v;this.getAttributes=function(){return v===void 0&&I(this),v};let g=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return g===!1&&(g=r.getProgramParameter(R,tu)),g},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(R),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=nu++,this.cacheKey=n,this.usedTimes=1,this.program=R,this.vertexShader=y,this.fragmentShader=b,this}let Mu=0;class xu{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(n){const t=n.vertexShader,i=n.fragmentShader,r=this._getShaderStage(t),a=this._getShaderStage(i),o=this._getShaderCacheForMaterial(n);return o.has(r)===!1&&(o.add(r),r.usedTimes++),o.has(a)===!1&&(o.add(a),a.usedTimes++),this}remove(n){const t=this.materialCache.get(n);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(n),this}getVertexShaderID(n){return this._getShaderStage(n.vertexShader).id}getFragmentShaderID(n){return this._getShaderStage(n.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(n){const t=this.materialCache;let i=t.get(n);return i===void 0&&(i=new Set,t.set(n,i)),i}_getShaderStage(n){const t=this.shaderCache;let i=t.get(n);return i===void 0&&(i=new Au(n),t.set(n,i)),i}}class Au{constructor(n){this.id=Mu++,this.code=n,this.usedTimes=0}}function Ru(e,n,t,i,r,a,o){const s=new bo,l=new xu,u=new Set,_=[],p=r.logarithmicDepthBuffer,m=r.vertexTextures;let S=r.precision;const w={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function R(v){return u.add(v),v===0?"uv":`uv${v}`}function d(v,g,P,B,X){const F=B.fog,K=X.geometry,V=v.isMeshStandardMaterial?B.environment:null,ee=(v.isMeshStandardMaterial?t:n).get(v.envMap||V),H=ee&&ee.mapping===Un?ee.image.height:null,ce=w[v.type];v.precision!==null&&(S=r.getMaxPrecision(v.precision),S!==v.precision&&console.warn("THREE.WebGLProgram.getParameters:",v.precision,"not supported, using",S,"instead."));const _e=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,Re=_e!==void 0?_e.length:0;let De=0;K.morphAttributes.position!==void 0&&(De=1),K.morphAttributes.normal!==void 0&&(De=2),K.morphAttributes.color!==void 0&&(De=3);let Ze,Ye,He,W;if(ce){const ze=Rt[ce];Ze=ze.vertexShader,Ye=ze.fragmentShader}else Ze=v.vertexShader,Ye=v.fragmentShader,l.update(v),He=l.getVertexShaderID(v),W=l.getFragmentShaderID(v);const $=e.getRenderTarget(),fe=e.state.buffers.depth.getReversed(),Le=X.isInstancedMesh===!0,Se=X.isBatchedMesh===!0,Be=!!v.map,ct=!!v.matcap,M=!!ee,je=!!v.aoMap,Pe=!!v.lightMap,be=!!v.bumpMap,pe=!!v.normalMap,Qe=!!v.displacementMap,he=!!v.emissiveMap,Ie=!!v.metalnessMap,st=!!v.roughnessMap,it=v.anisotropy>0,E=v.clearcoat>0,f=v.dispersion>0,U=v.iridescence>0,k=v.sheen>0,q=v.transmission>0,G=it&&!!v.anisotropyMap,Ee=E&&!!v.clearcoatMap,te=E&&!!v.clearcoatNormalMap,me=E&&!!v.clearcoatRoughnessMap,ge=U&&!!v.iridescenceMap,Q=U&&!!v.iridescenceThicknessMap,oe=k&&!!v.sheenColorMap,Ae=k&&!!v.sheenRoughnessMap,ve=!!v.specularMap,re=!!v.specularColorMap,Ue=!!v.specularIntensityMap,x=q&&!!v.transmissionMap,J=q&&!!v.thicknessMap,ne=!!v.gradientMap,le=!!v.alphaMap,Z=v.alphaTest>0,Y=!!v.alphaHash,de=!!v.extensions;let we=It;v.toneMapped&&($===null||$.isXRRenderTarget===!0)&&(we=e.toneMapping);const Ke={shaderID:ce,shaderType:v.type,shaderName:v.name,vertexShader:Ze,fragmentShader:Ye,defines:v.defines,customVertexShaderID:He,customFragmentShaderID:W,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:S,batching:Se,batchingColor:Se&&X._colorsTexture!==null,instancing:Le,instancingColor:Le&&X.instanceColor!==null,instancingMorph:Le&&X.morphTexture!==null,supportsVertexTextures:m,outputColorSpace:$===null?e.outputColorSpace:$.isXRRenderTarget===!0?$.texture.colorSpace:gt,alphaToCoverage:!!v.alphaToCoverage,map:Be,matcap:ct,envMap:M,envMapMode:M&&ee.mapping,envMapCubeUVHeight:H,aoMap:je,lightMap:Pe,bumpMap:be,normalMap:pe,displacementMap:m&&Qe,emissiveMap:he,normalMapObjectSpace:pe&&v.normalMapType===Mo,normalMapTangentSpace:pe&&v.normalMapType===To,metalnessMap:Ie,roughnessMap:st,anisotropy:it,anisotropyMap:G,clearcoat:E,clearcoatMap:Ee,clearcoatNormalMap:te,clearcoatRoughnessMap:me,dispersion:f,iridescence:U,iridescenceMap:ge,iridescenceThicknessMap:Q,sheen:k,sheenColorMap:oe,sheenRoughnessMap:Ae,specularMap:ve,specularColorMap:re,specularIntensityMap:Ue,transmission:q,transmissionMap:x,thicknessMap:J,gradientMap:ne,opaque:v.transparent===!1&&v.blending===An&&v.alphaToCoverage===!1,alphaMap:le,alphaTest:Z,alphaHash:Y,combine:v.combine,mapUv:Be&&R(v.map.channel),aoMapUv:je&&R(v.aoMap.channel),lightMapUv:Pe&&R(v.lightMap.channel),bumpMapUv:be&&R(v.bumpMap.channel),normalMapUv:pe&&R(v.normalMap.channel),displacementMapUv:Qe&&R(v.displacementMap.channel),emissiveMapUv:he&&R(v.emissiveMap.channel),metalnessMapUv:Ie&&R(v.metalnessMap.channel),roughnessMapUv:st&&R(v.roughnessMap.channel),anisotropyMapUv:G&&R(v.anisotropyMap.channel),clearcoatMapUv:Ee&&R(v.clearcoatMap.channel),clearcoatNormalMapUv:te&&R(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:me&&R(v.clearcoatRoughnessMap.channel),iridescenceMapUv:ge&&R(v.iridescenceMap.channel),iridescenceThicknessMapUv:Q&&R(v.iridescenceThicknessMap.channel),sheenColorMapUv:oe&&R(v.sheenColorMap.channel),sheenRoughnessMapUv:Ae&&R(v.sheenRoughnessMap.channel),specularMapUv:ve&&R(v.specularMap.channel),specularColorMapUv:re&&R(v.specularColorMap.channel),specularIntensityMapUv:Ue&&R(v.specularIntensityMap.channel),transmissionMapUv:x&&R(v.transmissionMap.channel),thicknessMapUv:J&&R(v.thicknessMap.channel),alphaMapUv:le&&R(v.alphaMap.channel),vertexTangents:!!K.attributes.tangent&&(pe||it),vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,pointsUvs:X.isPoints===!0&&!!K.attributes.uv&&(Be||le),fog:!!F,useFog:v.fog===!0,fogExp2:!!F&&F.isFogExp2,flatShading:v.flatShading===!0&&v.wireframe===!1,sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:p,reversedDepthBuffer:fe,skinning:X.isSkinnedMesh===!0,morphTargets:K.morphAttributes.position!==void 0,morphNormals:K.morphAttributes.normal!==void 0,morphColors:K.morphAttributes.color!==void 0,morphTargetsCount:Re,morphTextureStride:De,numDirLights:g.directional.length,numPointLights:g.point.length,numSpotLights:g.spot.length,numSpotLightMaps:g.spotLightMap.length,numRectAreaLights:g.rectArea.length,numHemiLights:g.hemi.length,numDirLightShadows:g.directionalShadowMap.length,numPointLightShadows:g.pointShadowMap.length,numSpotLightShadows:g.spotShadowMap.length,numSpotLightShadowsWithMaps:g.numSpotLightShadowsWithMaps,numLightProbes:g.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:v.dithering,shadowMapEnabled:e.shadowMap.enabled&&P.length>0,shadowMapType:e.shadowMap.type,toneMapping:we,decodeVideoTexture:Be&&v.map.isVideoTexture===!0&&nt.getTransfer(v.map.colorSpace)===$e,decodeVideoTextureEmissive:he&&v.emissiveMap.isVideoTexture===!0&&nt.getTransfer(v.emissiveMap.colorSpace)===$e,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===bt,flipSided:v.side===_t,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:de&&v.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(de&&v.extensions.multiDraw===!0||Se)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Ke.vertexUv1s=u.has(1),Ke.vertexUv2s=u.has(2),Ke.vertexUv3s=u.has(3),u.clear(),Ke}function c(v){const g=[];if(v.shaderID?g.push(v.shaderID):(g.push(v.customVertexShaderID),g.push(v.customFragmentShaderID)),v.defines!==void 0)for(const P in v.defines)g.push(P),g.push(v.defines[P]);return v.isRawShaderMaterial===!1&&(L(g,v),A(g,v),g.push(e.outputColorSpace)),g.push(v.customProgramCacheKey),g.join()}function L(v,g){v.push(g.precision),v.push(g.outputColorSpace),v.push(g.envMapMode),v.push(g.envMapCubeUVHeight),v.push(g.mapUv),v.push(g.alphaMapUv),v.push(g.lightMapUv),v.push(g.aoMapUv),v.push(g.bumpMapUv),v.push(g.normalMapUv),v.push(g.displacementMapUv),v.push(g.emissiveMapUv),v.push(g.metalnessMapUv),v.push(g.roughnessMapUv),v.push(g.anisotropyMapUv),v.push(g.clearcoatMapUv),v.push(g.clearcoatNormalMapUv),v.push(g.clearcoatRoughnessMapUv),v.push(g.iridescenceMapUv),v.push(g.iridescenceThicknessMapUv),v.push(g.sheenColorMapUv),v.push(g.sheenRoughnessMapUv),v.push(g.specularMapUv),v.push(g.specularColorMapUv),v.push(g.specularIntensityMapUv),v.push(g.transmissionMapUv),v.push(g.thicknessMapUv),v.push(g.combine),v.push(g.fogExp2),v.push(g.sizeAttenuation),v.push(g.morphTargetsCount),v.push(g.morphAttributeCount),v.push(g.numDirLights),v.push(g.numPointLights),v.push(g.numSpotLights),v.push(g.numSpotLightMaps),v.push(g.numHemiLights),v.push(g.numRectAreaLights),v.push(g.numDirLightShadows),v.push(g.numPointLightShadows),v.push(g.numSpotLightShadows),v.push(g.numSpotLightShadowsWithMaps),v.push(g.numLightProbes),v.push(g.shadowMapType),v.push(g.toneMapping),v.push(g.numClippingPlanes),v.push(g.numClipIntersection),v.push(g.depthPacking)}function A(v,g){s.disableAll(),g.supportsVertexTextures&&s.enable(0),g.instancing&&s.enable(1),g.instancingColor&&s.enable(2),g.instancingMorph&&s.enable(3),g.matcap&&s.enable(4),g.envMap&&s.enable(5),g.normalMapObjectSpace&&s.enable(6),g.normalMapTangentSpace&&s.enable(7),g.clearcoat&&s.enable(8),g.iridescence&&s.enable(9),g.alphaTest&&s.enable(10),g.vertexColors&&s.enable(11),g.vertexAlphas&&s.enable(12),g.vertexUv1s&&s.enable(13),g.vertexUv2s&&s.enable(14),g.vertexUv3s&&s.enable(15),g.vertexTangents&&s.enable(16),g.anisotropy&&s.enable(17),g.alphaHash&&s.enable(18),g.batching&&s.enable(19),g.dispersion&&s.enable(20),g.batchingColor&&s.enable(21),g.gradientMap&&s.enable(22),v.push(s.mask),s.disableAll(),g.fog&&s.enable(0),g.useFog&&s.enable(1),g.flatShading&&s.enable(2),g.logarithmicDepthBuffer&&s.enable(3),g.reversedDepthBuffer&&s.enable(4),g.skinning&&s.enable(5),g.morphTargets&&s.enable(6),g.morphNormals&&s.enable(7),g.morphColors&&s.enable(8),g.premultipliedAlpha&&s.enable(9),g.shadowMapEnabled&&s.enable(10),g.doubleSided&&s.enable(11),g.flipSided&&s.enable(12),g.useDepthPacking&&s.enable(13),g.dithering&&s.enable(14),g.transmission&&s.enable(15),g.sheen&&s.enable(16),g.opaque&&s.enable(17),g.pointsUvs&&s.enable(18),g.decodeVideoTexture&&s.enable(19),g.decodeVideoTextureEmissive&&s.enable(20),g.alphaToCoverage&&s.enable(21),v.push(s.mask)}function T(v){const g=w[v.type];let P;if(g){const B=Rt[g];P=So.clone(B.uniforms)}else P=v.uniforms;return P}function y(v,g){let P;for(let B=0,X=_.length;B<X;B++){const F=_[B];if(F.cacheKey===g){P=F,++P.usedTimes;break}}return P===void 0&&(P=new Tu(e,g,v,a),_.push(P)),P}function b(v){if(--v.usedTimes===0){const g=_.indexOf(v);_[g]=_[_.length-1],_.pop(),v.destroy()}}function I(v){l.remove(v)}function z(){l.dispose()}return{getParameters:d,getProgramCacheKey:c,getUniforms:T,acquireProgram:y,releaseProgram:b,releaseShaderCache:I,programs:_,dispose:z}}function bu(){let e=new WeakMap;function n(o){return e.has(o)}function t(o){let s=e.get(o);return s===void 0&&(s={},e.set(o,s)),s}function i(o){e.delete(o)}function r(o,s,l){e.get(o)[s]=l}function a(){e=new WeakMap}return{has:n,get:t,remove:i,update:r,dispose:a}}function Cu(e,n){return e.groupOrder!==n.groupOrder?e.groupOrder-n.groupOrder:e.renderOrder!==n.renderOrder?e.renderOrder-n.renderOrder:e.material.id!==n.material.id?e.material.id-n.material.id:e.z!==n.z?e.z-n.z:e.id-n.id}function yr(e,n){return e.groupOrder!==n.groupOrder?e.groupOrder-n.groupOrder:e.renderOrder!==n.renderOrder?e.renderOrder-n.renderOrder:e.z!==n.z?n.z-e.z:e.id-n.id}function Nr(){const e=[];let n=0;const t=[],i=[],r=[];function a(){n=0,t.length=0,i.length=0,r.length=0}function o(p,m,S,w,R,d){let c=e[n];return c===void 0?(c={id:p.id,object:p,geometry:m,material:S,groupOrder:w,renderOrder:p.renderOrder,z:R,group:d},e[n]=c):(c.id=p.id,c.object=p,c.geometry=m,c.material=S,c.groupOrder=w,c.renderOrder=p.renderOrder,c.z=R,c.group=d),n++,c}function s(p,m,S,w,R,d){const c=o(p,m,S,w,R,d);S.transmission>0?i.push(c):S.transparent===!0?r.push(c):t.push(c)}function l(p,m,S,w,R,d){const c=o(p,m,S,w,R,d);S.transmission>0?i.unshift(c):S.transparent===!0?r.unshift(c):t.unshift(c)}function u(p,m){t.length>1&&t.sort(p||Cu),i.length>1&&i.sort(m||yr),r.length>1&&r.sort(m||yr)}function _(){for(let p=n,m=e.length;p<m;p++){const S=e[p];if(S.id===null)break;S.id=null,S.object=null,S.geometry=null,S.material=null,S.group=null}}return{opaque:t,transmissive:i,transparent:r,init:a,push:s,unshift:l,finish:_,sort:u}}function Lu(){let e=new WeakMap;function n(i,r){const a=e.get(i);let o;return a===void 0?(o=new Nr,e.set(i,[o])):r>=a.length?(o=new Nr,a.push(o)):o=a[r],o}function t(){e=new WeakMap}return{get:n,dispose:t}}function wu(){const e={};return{get:function(n){if(e[n.id]!==void 0)return e[n.id];let t;switch(n.type){case"DirectionalLight":t={direction:new Ne,color:new ke};break;case"SpotLight":t={position:new Ne,direction:new Ne,color:new ke,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new Ne,color:new ke,distance:0,decay:0};break;case"HemisphereLight":t={direction:new Ne,skyColor:new ke,groundColor:new ke};break;case"RectAreaLight":t={color:new ke,position:new Ne,halfWidth:new Ne,halfHeight:new Ne};break}return e[n.id]=t,t}}}function Pu(){const e={};return{get:function(n){if(e[n.id]!==void 0)return e[n.id];let t;switch(n.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new lt};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new lt};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new lt,shadowCameraNear:1,shadowCameraFar:1e3};break}return e[n.id]=t,t}}}let Du=0;function Uu(e,n){return(n.castShadow?2:0)-(e.castShadow?2:0)+(n.map?1:0)-(e.map?1:0)}function Iu(e){const n=new wu,t=Pu(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let u=0;u<9;u++)i.probe.push(new Ne);const r=new Ne,a=new Dt,o=new Dt;function s(u){let _=0,p=0,m=0;for(let v=0;v<9;v++)i.probe[v].set(0,0,0);let S=0,w=0,R=0,d=0,c=0,L=0,A=0,T=0,y=0,b=0,I=0;u.sort(Uu);for(let v=0,g=u.length;v<g;v++){const P=u[v],B=P.color,X=P.intensity,F=P.distance,K=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)_+=B.r*X,p+=B.g*X,m+=B.b*X;else if(P.isLightProbe){for(let V=0;V<9;V++)i.probe[V].addScaledVector(P.sh.coefficients[V],X);I++}else if(P.isDirectionalLight){const V=n.get(P);if(V.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const ee=P.shadow,H=t.get(P);H.shadowIntensity=ee.intensity,H.shadowBias=ee.bias,H.shadowNormalBias=ee.normalBias,H.shadowRadius=ee.radius,H.shadowMapSize=ee.mapSize,i.directionalShadow[S]=H,i.directionalShadowMap[S]=K,i.directionalShadowMatrix[S]=P.shadow.matrix,L++}i.directional[S]=V,S++}else if(P.isSpotLight){const V=n.get(P);V.position.setFromMatrixPosition(P.matrixWorld),V.color.copy(B).multiplyScalar(X),V.distance=F,V.coneCos=Math.cos(P.angle),V.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),V.decay=P.decay,i.spot[R]=V;const ee=P.shadow;if(P.map&&(i.spotLightMap[y]=P.map,y++,ee.updateMatrices(P),P.castShadow&&b++),i.spotLightMatrix[R]=ee.matrix,P.castShadow){const H=t.get(P);H.shadowIntensity=ee.intensity,H.shadowBias=ee.bias,H.shadowNormalBias=ee.normalBias,H.shadowRadius=ee.radius,H.shadowMapSize=ee.mapSize,i.spotShadow[R]=H,i.spotShadowMap[R]=K,T++}R++}else if(P.isRectAreaLight){const V=n.get(P);V.color.copy(B).multiplyScalar(X),V.halfWidth.set(P.width*.5,0,0),V.halfHeight.set(0,P.height*.5,0),i.rectArea[d]=V,d++}else if(P.isPointLight){const V=n.get(P);if(V.color.copy(P.color).multiplyScalar(P.intensity),V.distance=P.distance,V.decay=P.decay,P.castShadow){const ee=P.shadow,H=t.get(P);H.shadowIntensity=ee.intensity,H.shadowBias=ee.bias,H.shadowNormalBias=ee.normalBias,H.shadowRadius=ee.radius,H.shadowMapSize=ee.mapSize,H.shadowCameraNear=ee.camera.near,H.shadowCameraFar=ee.camera.far,i.pointShadow[w]=H,i.pointShadowMap[w]=K,i.pointShadowMatrix[w]=P.shadow.matrix,A++}i.point[w]=V,w++}else if(P.isHemisphereLight){const V=n.get(P);V.skyColor.copy(P.color).multiplyScalar(X),V.groundColor.copy(P.groundColor).multiplyScalar(X),i.hemi[c]=V,c++}}d>0&&(e.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ie.LTC_FLOAT_1,i.rectAreaLTC2=ie.LTC_FLOAT_2):(i.rectAreaLTC1=ie.LTC_HALF_1,i.rectAreaLTC2=ie.LTC_HALF_2)),i.ambient[0]=_,i.ambient[1]=p,i.ambient[2]=m;const z=i.hash;(z.directionalLength!==S||z.pointLength!==w||z.spotLength!==R||z.rectAreaLength!==d||z.hemiLength!==c||z.numDirectionalShadows!==L||z.numPointShadows!==A||z.numSpotShadows!==T||z.numSpotMaps!==y||z.numLightProbes!==I)&&(i.directional.length=S,i.spot.length=R,i.rectArea.length=d,i.point.length=w,i.hemi.length=c,i.directionalShadow.length=L,i.directionalShadowMap.length=L,i.pointShadow.length=A,i.pointShadowMap.length=A,i.spotShadow.length=T,i.spotShadowMap.length=T,i.directionalShadowMatrix.length=L,i.pointShadowMatrix.length=A,i.spotLightMatrix.length=T+y-b,i.spotLightMap.length=y,i.numSpotLightShadowsWithMaps=b,i.numLightProbes=I,z.directionalLength=S,z.pointLength=w,z.spotLength=R,z.rectAreaLength=d,z.hemiLength=c,z.numDirectionalShadows=L,z.numPointShadows=A,z.numSpotShadows=T,z.numSpotMaps=y,z.numLightProbes=I,i.version=Du++)}function l(u,_){let p=0,m=0,S=0,w=0,R=0;const d=_.matrixWorldInverse;for(let c=0,L=u.length;c<L;c++){const A=u[c];if(A.isDirectionalLight){const T=i.directional[p];T.direction.setFromMatrixPosition(A.matrixWorld),r.setFromMatrixPosition(A.target.matrixWorld),T.direction.sub(r),T.direction.transformDirection(d),p++}else if(A.isSpotLight){const T=i.spot[S];T.position.setFromMatrixPosition(A.matrixWorld),T.position.applyMatrix4(d),T.direction.setFromMatrixPosition(A.matrixWorld),r.setFromMatrixPosition(A.target.matrixWorld),T.direction.sub(r),T.direction.transformDirection(d),S++}else if(A.isRectAreaLight){const T=i.rectArea[w];T.position.setFromMatrixPosition(A.matrixWorld),T.position.applyMatrix4(d),o.identity(),a.copy(A.matrixWorld),a.premultiply(d),o.extractRotation(a),T.halfWidth.set(A.width*.5,0,0),T.halfHeight.set(0,A.height*.5,0),T.halfWidth.applyMatrix4(o),T.halfHeight.applyMatrix4(o),w++}else if(A.isPointLight){const T=i.point[m];T.position.setFromMatrixPosition(A.matrixWorld),T.position.applyMatrix4(d),m++}else if(A.isHemisphereLight){const T=i.hemi[R];T.direction.setFromMatrixPosition(A.matrixWorld),T.direction.transformDirection(d),R++}}}return{setup:s,setupView:l,state:i}}function Or(e){const n=new Iu(e),t=[],i=[];function r(_){u.camera=_,t.length=0,i.length=0}function a(_){t.push(_)}function o(_){i.push(_)}function s(){n.setup(t)}function l(_){n.setupView(t,_)}const u={lightsArray:t,shadowsArray:i,camera:null,lights:n,transmissionRenderTarget:{}};return{init:r,state:u,setupLights:s,setupLightsView:l,pushLight:a,pushShadow:o}}function yu(e){let n=new WeakMap;function t(r,a=0){const o=n.get(r);let s;return o===void 0?(s=new Or(e),n.set(r,[s])):a>=o.length?(s=new Or(e),o.push(s)):s=o[a],s}function i(){n=new WeakMap}return{get:t,dispose:i}}const Nu=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ou=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Fu(e,n,t){let i=new kr;const r=new lt,a=new lt,o=new pt,s=new ro({depthPacking:ao}),l=new oo,u={},_=t.maxTextureSize,p={[rn]:_t,[_t]:rn,[bt]:bt},m=new Yt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new lt},radius:{value:4}},vertexShader:Nu,fragmentShader:Ou}),S=m.clone();S.defines.HORIZONTAL_PASS=1;const w=new vi;w.setAttribute("position",new Wt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const R=new rt(w,m),d=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=qr;let c=this.type;this.render=function(b,I,z){if(d.enabled===!1||d.autoUpdate===!1&&d.needsUpdate===!1||b.length===0)return;const v=e.getRenderTarget(),g=e.getActiveCubeFace(),P=e.getActiveMipmapLevel(),B=e.state;B.setBlending(zt),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);const X=c!==xt&&this.type===xt,F=c===xt&&this.type!==xt;for(let K=0,V=b.length;K<V;K++){const ee=b[K],H=ee.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",ee,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;r.copy(H.mapSize);const ce=H.getFrameExtents();if(r.multiply(ce),a.copy(H.mapSize),(r.x>_||r.y>_)&&(r.x>_&&(a.x=Math.floor(_/ce.x),r.x=a.x*ce.x,H.mapSize.x=a.x),r.y>_&&(a.y=Math.floor(_/ce.y),r.y=a.y*ce.y,H.mapSize.y=a.y)),H.map===null||X===!0||F===!0){const Re=this.type!==xt?{minFilter:Xt,magFilter:Xt}:{};H.map!==null&&H.map.dispose(),H.map=new nn(r.x,r.y,Re),H.map.texture.name=ee.name+".shadowMap",H.camera.updateProjectionMatrix()}e.setRenderTarget(H.map),e.clear();const _e=H.getViewportCount();for(let Re=0;Re<_e;Re++){const De=H.getViewport(Re);o.set(a.x*De.x,a.y*De.y,a.x*De.z,a.y*De.w),B.viewport(o),H.updateMatrices(ee,Re),i=H.getFrustum(),T(I,z,H.camera,ee,this.type)}H.isPointLightShadow!==!0&&this.type===xt&&L(H,z),H.needsUpdate=!1}c=this.type,d.needsUpdate=!1,e.setRenderTarget(v,g,P)};function L(b,I){const z=n.update(R);m.defines.VSM_SAMPLES!==b.blurSamples&&(m.defines.VSM_SAMPLES=b.blurSamples,S.defines.VSM_SAMPLES=b.blurSamples,m.needsUpdate=!0,S.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new nn(r.x,r.y)),m.uniforms.shadow_pass.value=b.map.texture,m.uniforms.resolution.value=b.mapSize,m.uniforms.radius.value=b.radius,e.setRenderTarget(b.mapPass),e.clear(),e.renderBufferDirect(I,null,z,m,R,null),S.uniforms.shadow_pass.value=b.mapPass.texture,S.uniforms.resolution.value=b.mapSize,S.uniforms.radius.value=b.radius,e.setRenderTarget(b.map),e.clear(),e.renderBufferDirect(I,null,z,S,R,null)}function A(b,I,z,v){let g=null;const P=z.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(P!==void 0)g=P;else if(g=z.isPointLight===!0?l:s,e.localClippingEnabled&&I.clipShadows===!0&&Array.isArray(I.clippingPlanes)&&I.clippingPlanes.length!==0||I.displacementMap&&I.displacementScale!==0||I.alphaMap&&I.alphaTest>0||I.map&&I.alphaTest>0||I.alphaToCoverage===!0){const B=g.uuid,X=I.uuid;let F=u[B];F===void 0&&(F={},u[B]=F);let K=F[X];K===void 0&&(K=g.clone(),F[X]=K,I.addEventListener("dispose",y)),g=K}if(g.visible=I.visible,g.wireframe=I.wireframe,v===xt?g.side=I.shadowSide!==null?I.shadowSide:I.side:g.side=I.shadowSide!==null?I.shadowSide:p[I.side],g.alphaMap=I.alphaMap,g.alphaTest=I.alphaToCoverage===!0?.5:I.alphaTest,g.map=I.map,g.clipShadows=I.clipShadows,g.clippingPlanes=I.clippingPlanes,g.clipIntersection=I.clipIntersection,g.displacementMap=I.displacementMap,g.displacementScale=I.displacementScale,g.displacementBias=I.displacementBias,g.wireframeLinewidth=I.wireframeLinewidth,g.linewidth=I.linewidth,z.isPointLight===!0&&g.isMeshDistanceMaterial===!0){const B=e.properties.get(g);B.light=z}return g}function T(b,I,z,v,g){if(b.visible===!1)return;if(b.layers.test(I.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&g===xt)&&(!b.frustumCulled||i.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(z.matrixWorldInverse,b.matrixWorld);const X=n.update(b),F=b.material;if(Array.isArray(F)){const K=X.groups;for(let V=0,ee=K.length;V<ee;V++){const H=K[V],ce=F[H.materialIndex];if(ce&&ce.visible){const _e=A(b,ce,v,g);b.onBeforeShadow(e,b,I,z,X,_e,H),e.renderBufferDirect(z,null,X,_e,b,H),b.onAfterShadow(e,b,I,z,X,_e,H)}}}else if(F.visible){const K=A(b,F,v,g);b.onBeforeShadow(e,b,I,z,X,K,null),e.renderBufferDirect(z,null,X,K,b,null),b.onAfterShadow(e,b,I,z,X,K,null)}}const B=b.children;for(let X=0,F=B.length;X<F;X++)T(B[X],I,z,v,g)}function y(b){b.target.removeEventListener("dispose",y);for(const z in u){const v=u[z],g=b.target.uuid;g in v&&(v[g].dispose(),delete v[g])}}}const Bu={[oi]:ai,[ri]:ti,[ii]:ei,[Cn]:ni,[ai]:oi,[ti]:ri,[ei]:ii,[ni]:Cn};function Hu(e,n){function t(){let x=!1;const J=new pt;let ne=null;const le=new pt(0,0,0,0);return{setMask:function(Z){ne!==Z&&!x&&(e.colorMask(Z,Z,Z,Z),ne=Z)},setLocked:function(Z){x=Z},setClear:function(Z,Y,de,we,Ke){Ke===!0&&(Z*=we,Y*=we,de*=we),J.set(Z,Y,de,we),le.equals(J)===!1&&(e.clearColor(Z,Y,de,we),le.copy(J))},reset:function(){x=!1,ne=null,le.set(-1,0,0,0)}}}function i(){let x=!1,J=!1,ne=null,le=null,Z=null;return{setReversed:function(Y){if(J!==Y){const de=n.get("EXT_clip_control");Y?de.clipControlEXT(de.LOWER_LEFT_EXT,de.ZERO_TO_ONE_EXT):de.clipControlEXT(de.LOWER_LEFT_EXT,de.NEGATIVE_ONE_TO_ONE_EXT),J=Y;const we=Z;Z=null,this.setClear(we)}},getReversed:function(){return J},setTest:function(Y){Y?$(e.DEPTH_TEST):fe(e.DEPTH_TEST)},setMask:function(Y){ne!==Y&&!x&&(e.depthMask(Y),ne=Y)},setFunc:function(Y){if(J&&(Y=Bu[Y]),le!==Y){switch(Y){case oi:e.depthFunc(e.NEVER);break;case ai:e.depthFunc(e.ALWAYS);break;case ri:e.depthFunc(e.LESS);break;case Cn:e.depthFunc(e.LEQUAL);break;case ii:e.depthFunc(e.EQUAL);break;case ni:e.depthFunc(e.GEQUAL);break;case ti:e.depthFunc(e.GREATER);break;case ei:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}le=Y}},setLocked:function(Y){x=Y},setClear:function(Y){Z!==Y&&(J&&(Y=1-Y),e.clearDepth(Y),Z=Y)},reset:function(){x=!1,ne=null,le=null,Z=null,J=!1}}}function r(){let x=!1,J=null,ne=null,le=null,Z=null,Y=null,de=null,we=null,Ke=null;return{setTest:function(ze){x||(ze?$(e.STENCIL_TEST):fe(e.STENCIL_TEST))},setMask:function(ze){J!==ze&&!x&&(e.stencilMask(ze),J=ze)},setFunc:function(ze,Lt,Tt){(ne!==ze||le!==Lt||Z!==Tt)&&(e.stencilFunc(ze,Lt,Tt),ne=ze,le=Lt,Z=Tt)},setOp:function(ze,Lt,Tt){(Y!==ze||de!==Lt||we!==Tt)&&(e.stencilOp(ze,Lt,Tt),Y=ze,de=Lt,we=Tt)},setLocked:function(ze){x=ze},setClear:function(ze){Ke!==ze&&(e.clearStencil(ze),Ke=ze)},reset:function(){x=!1,J=null,ne=null,le=null,Z=null,Y=null,de=null,we=null,Ke=null}}}const a=new t,o=new i,s=new r,l=new WeakMap,u=new WeakMap;let _={},p={},m=new WeakMap,S=[],w=null,R=!1,d=null,c=null,L=null,A=null,T=null,y=null,b=null,I=new ke(0,0,0),z=0,v=!1,g=null,P=null,B=null,X=null,F=null;const K=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let V=!1,ee=0;const H=e.getParameter(e.VERSION);H.indexOf("WebGL")!==-1?(ee=parseFloat(/^WebGL (\d)/.exec(H)[1]),V=ee>=1):H.indexOf("OpenGL ES")!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),V=ee>=2);let ce=null,_e={};const Re=e.getParameter(e.SCISSOR_BOX),De=e.getParameter(e.VIEWPORT),Ze=new pt().fromArray(Re),Ye=new pt().fromArray(De);function He(x,J,ne,le){const Z=new Uint8Array(4),Y=e.createTexture();e.bindTexture(x,Y),e.texParameteri(x,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(x,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let de=0;de<ne;de++)x===e.TEXTURE_3D||x===e.TEXTURE_2D_ARRAY?e.texImage3D(J,0,e.RGBA,1,1,le,0,e.RGBA,e.UNSIGNED_BYTE,Z):e.texImage2D(J+de,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,Z);return Y}const W={};W[e.TEXTURE_2D]=He(e.TEXTURE_2D,e.TEXTURE_2D,1),W[e.TEXTURE_CUBE_MAP]=He(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),W[e.TEXTURE_2D_ARRAY]=He(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),W[e.TEXTURE_3D]=He(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),$(e.DEPTH_TEST),o.setFunc(Cn),be(!1),pe(rr),$(e.CULL_FACE),je(zt);function $(x){_[x]!==!0&&(e.enable(x),_[x]=!0)}function fe(x){_[x]!==!1&&(e.disable(x),_[x]=!1)}function Le(x,J){return p[x]!==J?(e.bindFramebuffer(x,J),p[x]=J,x===e.DRAW_FRAMEBUFFER&&(p[e.FRAMEBUFFER]=J),x===e.FRAMEBUFFER&&(p[e.DRAW_FRAMEBUFFER]=J),!0):!1}function Se(x,J){let ne=S,le=!1;if(x){ne=m.get(J),ne===void 0&&(ne=[],m.set(J,ne));const Z=x.textures;if(ne.length!==Z.length||ne[0]!==e.COLOR_ATTACHMENT0){for(let Y=0,de=Z.length;Y<de;Y++)ne[Y]=e.COLOR_ATTACHMENT0+Y;ne.length=Z.length,le=!0}}else ne[0]!==e.BACK&&(ne[0]=e.BACK,le=!0);le&&e.drawBuffers(ne)}function Be(x){return w!==x?(e.useProgram(x),w=x,!0):!1}const ct={[cn]:e.FUNC_ADD,[ya]:e.FUNC_SUBTRACT,[Ia]:e.FUNC_REVERSE_SUBTRACT};ct[Go]=e.MIN,ct[Vo]=e.MAX;const M={[$a]:e.ZERO,[qa]:e.ONE,[Ya]:e.SRC_COLOR,[Ka]:e.SRC_ALPHA,[Xa]:e.SRC_ALPHA_SATURATE,[Wa]:e.DST_COLOR,[za]:e.DST_ALPHA,[ka]:e.ONE_MINUS_SRC_COLOR,[Va]:e.ONE_MINUS_SRC_ALPHA,[Ga]:e.ONE_MINUS_DST_COLOR,[Ha]:e.ONE_MINUS_DST_ALPHA,[Ba]:e.CONSTANT_COLOR,[Fa]:e.ONE_MINUS_CONSTANT_COLOR,[Oa]:e.CONSTANT_ALPHA,[Na]:e.ONE_MINUS_CONSTANT_ALPHA};function je(x,J,ne,le,Z,Y,de,we,Ke,ze){if(x===zt){R===!0&&(fe(e.BLEND),R=!1);return}if(R===!1&&($(e.BLEND),R=!0),x!==vo){if(x!==d||ze!==v){if((c!==cn||T!==cn)&&(e.blendEquation(e.FUNC_ADD),c=cn,T=cn),ze)switch(x){case An:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case sr:e.blendFunc(e.ONE,e.ONE);break;case or:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case ar:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",x);break}else switch(x){case An:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case sr:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case or:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ar:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",x);break}L=null,A=null,y=null,b=null,I.set(0,0,0),z=0,d=x,v=ze}return}Z=Z||J,Y=Y||ne,de=de||le,(J!==c||Z!==T)&&(e.blendEquationSeparate(ct[J],ct[Z]),c=J,T=Z),(ne!==L||le!==A||Y!==y||de!==b)&&(e.blendFuncSeparate(M[ne],M[le],M[Y],M[de]),L=ne,A=le,y=Y,b=de),(we.equals(I)===!1||Ke!==z)&&(e.blendColor(we.r,we.g,we.b,Ke),I.copy(we),z=Ke),d=x,v=!1}function Pe(x,J){x.side===bt?fe(e.CULL_FACE):$(e.CULL_FACE);let ne=x.side===_t;J&&(ne=!ne),be(ne),x.blending===An&&x.transparent===!1?je(zt):je(x.blending,x.blendEquation,x.blendSrc,x.blendDst,x.blendEquationAlpha,x.blendSrcAlpha,x.blendDstAlpha,x.blendColor,x.blendAlpha,x.premultipliedAlpha),o.setFunc(x.depthFunc),o.setTest(x.depthTest),o.setMask(x.depthWrite),a.setMask(x.colorWrite);const le=x.stencilWrite;s.setTest(le),le&&(s.setMask(x.stencilWriteMask),s.setFunc(x.stencilFunc,x.stencilRef,x.stencilFuncMask),s.setOp(x.stencilFail,x.stencilZFail,x.stencilZPass)),he(x.polygonOffset,x.polygonOffsetFactor,x.polygonOffsetUnits),x.alphaToCoverage===!0?$(e.SAMPLE_ALPHA_TO_COVERAGE):fe(e.SAMPLE_ALPHA_TO_COVERAGE)}function be(x){g!==x&&(x?e.frontFace(e.CW):e.frontFace(e.CCW),g=x)}function pe(x){x!==_o?($(e.CULL_FACE),x!==P&&(x===rr?e.cullFace(e.BACK):x===go?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))):fe(e.CULL_FACE),P=x}function Qe(x){x!==B&&(V&&e.lineWidth(x),B=x)}function he(x,J,ne){x?($(e.POLYGON_OFFSET_FILL),(X!==J||F!==ne)&&(e.polygonOffset(J,ne),X=J,F=ne)):fe(e.POLYGON_OFFSET_FILL)}function Ie(x){x?$(e.SCISSOR_TEST):fe(e.SCISSOR_TEST)}function st(x){x===void 0&&(x=e.TEXTURE0+K-1),ce!==x&&(e.activeTexture(x),ce=x)}function it(x,J,ne){ne===void 0&&(ce===null?ne=e.TEXTURE0+K-1:ne=ce);let le=_e[ne];le===void 0&&(le={type:void 0,texture:void 0},_e[ne]=le),(le.type!==x||le.texture!==J)&&(ce!==ne&&(e.activeTexture(ne),ce=ne),e.bindTexture(x,J||W[x]),le.type=x,le.texture=J)}function E(){const x=_e[ce];x!==void 0&&x.type!==void 0&&(e.bindTexture(x.type,null),x.type=void 0,x.texture=void 0)}function f(){try{e.compressedTexImage2D(...arguments)}catch(x){console.error("THREE.WebGLState:",x)}}function U(){try{e.compressedTexImage3D(...arguments)}catch(x){console.error("THREE.WebGLState:",x)}}function k(){try{e.texSubImage2D(...arguments)}catch(x){console.error("THREE.WebGLState:",x)}}function q(){try{e.texSubImage3D(...arguments)}catch(x){console.error("THREE.WebGLState:",x)}}function G(){try{e.compressedTexSubImage2D(...arguments)}catch(x){console.error("THREE.WebGLState:",x)}}function Ee(){try{e.compressedTexSubImage3D(...arguments)}catch(x){console.error("THREE.WebGLState:",x)}}function te(){try{e.texStorage2D(...arguments)}catch(x){console.error("THREE.WebGLState:",x)}}function me(){try{e.texStorage3D(...arguments)}catch(x){console.error("THREE.WebGLState:",x)}}function ge(){try{e.texImage2D(...arguments)}catch(x){console.error("THREE.WebGLState:",x)}}function Q(){try{e.texImage3D(...arguments)}catch(x){console.error("THREE.WebGLState:",x)}}function oe(x){Ze.equals(x)===!1&&(e.scissor(x.x,x.y,x.z,x.w),Ze.copy(x))}function Ae(x){Ye.equals(x)===!1&&(e.viewport(x.x,x.y,x.z,x.w),Ye.copy(x))}function ve(x,J){let ne=u.get(J);ne===void 0&&(ne=new WeakMap,u.set(J,ne));let le=ne.get(x);le===void 0&&(le=e.getUniformBlockIndex(J,x.name),ne.set(x,le))}function re(x,J){const le=u.get(J).get(x);l.get(J)!==le&&(e.uniformBlockBinding(J,le,x.__bindingPointIndex),l.set(J,le))}function Ue(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),_={},ce=null,_e={},p={},m=new WeakMap,S=[],w=null,R=!1,d=null,c=null,L=null,A=null,T=null,y=null,b=null,I=new ke(0,0,0),z=0,v=!1,g=null,P=null,B=null,X=null,F=null,Ze.set(0,0,e.canvas.width,e.canvas.height),Ye.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:$,disable:fe,bindFramebuffer:Le,drawBuffers:Se,useProgram:Be,setBlending:je,setMaterial:Pe,setFlipSided:be,setCullFace:pe,setLineWidth:Qe,setPolygonOffset:he,setScissorTest:Ie,activeTexture:st,bindTexture:it,unbindTexture:E,compressedTexImage2D:f,compressedTexImage3D:U,texImage2D:ge,texImage3D:Q,updateUBOMapping:ve,uniformBlockBinding:re,texStorage2D:te,texStorage3D:me,texSubImage2D:k,texSubImage3D:q,compressedTexSubImage2D:G,compressedTexSubImage3D:Ee,scissor:oe,viewport:Ae,reset:Ue}}function Gu(e,n,t,i,r,a,o){const s=n.has("WEBGL_multisampled_render_to_texture")?n.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),u=new lt,_=new WeakMap;let p;const m=new WeakMap;let S=!1;try{S=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function w(E,f){return S?new OffscreenCanvas(E,f):Oo("canvas")}function R(E,f,U){let k=1;const q=it(E);if((q.width>U||q.height>U)&&(k=U/Math.max(q.width,q.height)),k<1)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap||typeof VideoFrame<"u"&&E instanceof VideoFrame){const G=Math.floor(k*q.width),Ee=Math.floor(k*q.height);p===void 0&&(p=w(G,Ee));const te=f?w(G,Ee):p;return te.width=G,te.height=Ee,te.getContext("2d").drawImage(E,0,0,G,Ee),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+q.width+"x"+q.height+") to ("+G+"x"+Ee+")."),te}else return"data"in E&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+q.width+"x"+q.height+")."),E;return E}function d(E){return E.generateMipmaps}function c(E){e.generateMipmap(E)}function L(E){return E.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:E.isWebGL3DRenderTarget?e.TEXTURE_3D:E.isWebGLArrayRenderTarget||E.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function A(E,f,U,k,q=!1){if(E!==null){if(e[E]!==void 0)return e[E];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let G=f;if(f===e.RED&&(U===e.FLOAT&&(G=e.R32F),U===e.HALF_FLOAT&&(G=e.R16F),U===e.UNSIGNED_BYTE&&(G=e.R8)),f===e.RED_INTEGER&&(U===e.UNSIGNED_BYTE&&(G=e.R8UI),U===e.UNSIGNED_SHORT&&(G=e.R16UI),U===e.UNSIGNED_INT&&(G=e.R32UI),U===e.BYTE&&(G=e.R8I),U===e.SHORT&&(G=e.R16I),U===e.INT&&(G=e.R32I)),f===e.RG&&(U===e.FLOAT&&(G=e.RG32F),U===e.HALF_FLOAT&&(G=e.RG16F),U===e.UNSIGNED_BYTE&&(G=e.RG8)),f===e.RG_INTEGER&&(U===e.UNSIGNED_BYTE&&(G=e.RG8UI),U===e.UNSIGNED_SHORT&&(G=e.RG16UI),U===e.UNSIGNED_INT&&(G=e.RG32UI),U===e.BYTE&&(G=e.RG8I),U===e.SHORT&&(G=e.RG16I),U===e.INT&&(G=e.RG32I)),f===e.RGB_INTEGER&&(U===e.UNSIGNED_BYTE&&(G=e.RGB8UI),U===e.UNSIGNED_SHORT&&(G=e.RGB16UI),U===e.UNSIGNED_INT&&(G=e.RGB32UI),U===e.BYTE&&(G=e.RGB8I),U===e.SHORT&&(G=e.RGB16I),U===e.INT&&(G=e.RGB32I)),f===e.RGBA_INTEGER&&(U===e.UNSIGNED_BYTE&&(G=e.RGBA8UI),U===e.UNSIGNED_SHORT&&(G=e.RGBA16UI),U===e.UNSIGNED_INT&&(G=e.RGBA32UI),U===e.BYTE&&(G=e.RGBA8I),U===e.SHORT&&(G=e.RGBA16I),U===e.INT&&(G=e.RGBA32I)),f===e.RGB&&(U===e.UNSIGNED_INT_5_9_9_9_REV&&(G=e.RGB9_E5),U===e.UNSIGNED_INT_10F_11F_11F_REV&&(G=e.R11F_G11F_B10F)),f===e.RGBA){const Ee=q?aa:nt.getTransfer(k);U===e.FLOAT&&(G=e.RGBA32F),U===e.HALF_FLOAT&&(G=e.RGBA16F),U===e.UNSIGNED_BYTE&&(G=Ee===$e?e.SRGB8_ALPHA8:e.RGBA8),U===e.UNSIGNED_SHORT_4_4_4_4&&(G=e.RGBA4),U===e.UNSIGNED_SHORT_5_5_5_1&&(G=e.RGB5_A1)}return(G===e.R16F||G===e.R32F||G===e.RG16F||G===e.RG32F||G===e.RGBA16F||G===e.RGBA32F)&&n.get("EXT_color_buffer_float"),G}function T(E,f){let U;return E?f===null||f===gn||f===_n?U=e.DEPTH24_STENCIL8:f===kt?U=e.DEPTH32F_STENCIL8:f===wn&&(U=e.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):f===null||f===gn||f===_n?U=e.DEPTH_COMPONENT24:f===kt?U=e.DEPTH_COMPONENT32F:f===wn&&(U=e.DEPTH_COMPONENT16),U}function y(E,f){return d(E)===!0||E.isFramebufferTexture&&E.minFilter!==Xt&&E.minFilter!==Pt?Math.log2(Math.max(f.width,f.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?f.mipmaps.length:1}function b(E){const f=E.target;f.removeEventListener("dispose",b),z(f),f.isVideoTexture&&_.delete(f)}function I(E){const f=E.target;f.removeEventListener("dispose",I),g(f)}function z(E){const f=i.get(E);if(f.__webglInit===void 0)return;const U=E.source,k=m.get(U);if(k){const q=k[f.__cacheKey];q.usedTimes--,q.usedTimes===0&&v(E),Object.keys(k).length===0&&m.delete(U)}i.remove(E)}function v(E){const f=i.get(E);e.deleteTexture(f.__webglTexture);const U=E.source,k=m.get(U);delete k[f.__cacheKey],o.memory.textures--}function g(E){const f=i.get(E);if(E.depthTexture&&(E.depthTexture.dispose(),i.remove(E.depthTexture)),E.isWebGLCubeRenderTarget)for(let k=0;k<6;k++){if(Array.isArray(f.__webglFramebuffer[k]))for(let q=0;q<f.__webglFramebuffer[k].length;q++)e.deleteFramebuffer(f.__webglFramebuffer[k][q]);else e.deleteFramebuffer(f.__webglFramebuffer[k]);f.__webglDepthbuffer&&e.deleteRenderbuffer(f.__webglDepthbuffer[k])}else{if(Array.isArray(f.__webglFramebuffer))for(let k=0;k<f.__webglFramebuffer.length;k++)e.deleteFramebuffer(f.__webglFramebuffer[k]);else e.deleteFramebuffer(f.__webglFramebuffer);if(f.__webglDepthbuffer&&e.deleteRenderbuffer(f.__webglDepthbuffer),f.__webglMultisampledFramebuffer&&e.deleteFramebuffer(f.__webglMultisampledFramebuffer),f.__webglColorRenderbuffer)for(let k=0;k<f.__webglColorRenderbuffer.length;k++)f.__webglColorRenderbuffer[k]&&e.deleteRenderbuffer(f.__webglColorRenderbuffer[k]);f.__webglDepthRenderbuffer&&e.deleteRenderbuffer(f.__webglDepthRenderbuffer)}const U=E.textures;for(let k=0,q=U.length;k<q;k++){const G=i.get(U[k]);G.__webglTexture&&(e.deleteTexture(G.__webglTexture),o.memory.textures--),i.remove(U[k])}i.remove(E)}let P=0;function B(){P=0}function X(){const E=P;return E>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+r.maxTextures),P+=1,E}function F(E){const f=[];return f.push(E.wrapS),f.push(E.wrapT),f.push(E.wrapR||0),f.push(E.magFilter),f.push(E.minFilter),f.push(E.anisotropy),f.push(E.internalFormat),f.push(E.format),f.push(E.type),f.push(E.generateMipmaps),f.push(E.premultiplyAlpha),f.push(E.flipY),f.push(E.unpackAlignment),f.push(E.colorSpace),f.join()}function K(E,f){const U=i.get(E);if(E.isVideoTexture&&Ie(E),E.isRenderTargetTexture===!1&&E.isExternalTexture!==!0&&E.version>0&&U.__version!==E.version){const k=E.image;if(k===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(k.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{W(U,E,f);return}}else E.isExternalTexture&&(U.__webglTexture=E.sourceTexture?E.sourceTexture:null);t.bindTexture(e.TEXTURE_2D,U.__webglTexture,e.TEXTURE0+f)}function V(E,f){const U=i.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&U.__version!==E.version){W(U,E,f);return}t.bindTexture(e.TEXTURE_2D_ARRAY,U.__webglTexture,e.TEXTURE0+f)}function ee(E,f){const U=i.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&U.__version!==E.version){W(U,E,f);return}t.bindTexture(e.TEXTURE_3D,U.__webglTexture,e.TEXTURE0+f)}function H(E,f){const U=i.get(E);if(E.version>0&&U.__version!==E.version){$(U,E,f);return}t.bindTexture(e.TEXTURE_CUBE_MAP,U.__webglTexture,e.TEXTURE0+f)}const ce={[Ln]:e.REPEAT,[Xr]:e.CLAMP_TO_EDGE,[Wr]:e.MIRRORED_REPEAT},_e={[Xt]:e.NEAREST,[Kr]:e.NEAREST_MIPMAP_NEAREST,[un]:e.NEAREST_MIPMAP_LINEAR,[Pt]:e.LINEAR,[xn]:e.LINEAR_MIPMAP_NEAREST,[Vt]:e.LINEAR_MIPMAP_LINEAR},Re={[no]:e.NEVER,[to]:e.ALWAYS,[eo]:e.LESS,[Yr]:e.LEQUAL,[Ja]:e.EQUAL,[Qa]:e.GEQUAL,[ja]:e.GREATER,[Za]:e.NOTEQUAL};function De(E,f){if(f.type===kt&&n.has("OES_texture_float_linear")===!1&&(f.magFilter===Pt||f.magFilter===xn||f.magFilter===un||f.magFilter===Vt||f.minFilter===Pt||f.minFilter===xn||f.minFilter===un||f.minFilter===Vt)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),e.texParameteri(E,e.TEXTURE_WRAP_S,ce[f.wrapS]),e.texParameteri(E,e.TEXTURE_WRAP_T,ce[f.wrapT]),(E===e.TEXTURE_3D||E===e.TEXTURE_2D_ARRAY)&&e.texParameteri(E,e.TEXTURE_WRAP_R,ce[f.wrapR]),e.texParameteri(E,e.TEXTURE_MAG_FILTER,_e[f.magFilter]),e.texParameteri(E,e.TEXTURE_MIN_FILTER,_e[f.minFilter]),f.compareFunction&&(e.texParameteri(E,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(E,e.TEXTURE_COMPARE_FUNC,Re[f.compareFunction])),n.has("EXT_texture_filter_anisotropic")===!0){if(f.magFilter===Xt||f.minFilter!==un&&f.minFilter!==Vt||f.type===kt&&n.has("OES_texture_float_linear")===!1)return;if(f.anisotropy>1||i.get(f).__currentAnisotropy){const U=n.get("EXT_texture_filter_anisotropic");e.texParameterf(E,U.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(f.anisotropy,r.getMaxAnisotropy())),i.get(f).__currentAnisotropy=f.anisotropy}}}function Ze(E,f){let U=!1;E.__webglInit===void 0&&(E.__webglInit=!0,f.addEventListener("dispose",b));const k=f.source;let q=m.get(k);q===void 0&&(q={},m.set(k,q));const G=F(f);if(G!==E.__cacheKey){q[G]===void 0&&(q[G]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,U=!0),q[G].usedTimes++;const Ee=q[E.__cacheKey];Ee!==void 0&&(q[E.__cacheKey].usedTimes--,Ee.usedTimes===0&&v(f)),E.__cacheKey=G,E.__webglTexture=q[G].texture}return U}function Ye(E,f,U){return Math.floor(Math.floor(E/U)/f)}function He(E,f,U,k){const G=E.updateRanges;if(G.length===0)t.texSubImage2D(e.TEXTURE_2D,0,0,0,f.width,f.height,U,k,f.data);else{G.sort((Q,oe)=>Q.start-oe.start);let Ee=0;for(let Q=1;Q<G.length;Q++){const oe=G[Ee],Ae=G[Q],ve=oe.start+oe.count,re=Ye(Ae.start,f.width,4),Ue=Ye(oe.start,f.width,4);Ae.start<=ve+1&&re===Ue&&Ye(Ae.start+Ae.count-1,f.width,4)===re?oe.count=Math.max(oe.count,Ae.start+Ae.count-oe.start):(++Ee,G[Ee]=Ae)}G.length=Ee+1;const te=e.getParameter(e.UNPACK_ROW_LENGTH),me=e.getParameter(e.UNPACK_SKIP_PIXELS),ge=e.getParameter(e.UNPACK_SKIP_ROWS);e.pixelStorei(e.UNPACK_ROW_LENGTH,f.width);for(let Q=0,oe=G.length;Q<oe;Q++){const Ae=G[Q],ve=Math.floor(Ae.start/4),re=Math.ceil(Ae.count/4),Ue=ve%f.width,x=Math.floor(ve/f.width),J=re,ne=1;e.pixelStorei(e.UNPACK_SKIP_PIXELS,Ue),e.pixelStorei(e.UNPACK_SKIP_ROWS,x),t.texSubImage2D(e.TEXTURE_2D,0,Ue,x,J,ne,U,k,f.data)}E.clearUpdateRanges(),e.pixelStorei(e.UNPACK_ROW_LENGTH,te),e.pixelStorei(e.UNPACK_SKIP_PIXELS,me),e.pixelStorei(e.UNPACK_SKIP_ROWS,ge)}}function W(E,f,U){let k=e.TEXTURE_2D;(f.isDataArrayTexture||f.isCompressedArrayTexture)&&(k=e.TEXTURE_2D_ARRAY),f.isData3DTexture&&(k=e.TEXTURE_3D);const q=Ze(E,f),G=f.source;t.bindTexture(k,E.__webglTexture,e.TEXTURE0+U);const Ee=i.get(G);if(G.version!==Ee.__version||q===!0){t.activeTexture(e.TEXTURE0+U);const te=nt.getPrimaries(nt.workingColorSpace),me=f.colorSpace===jt?null:nt.getPrimaries(f.colorSpace),ge=f.colorSpace===jt||te===me?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,f.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,f.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,f.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,ge);let Q=R(f.image,!1,r.maxTextureSize);Q=st(f,Q);const oe=a.convert(f.format,f.colorSpace),Ae=a.convert(f.type);let ve=A(f.internalFormat,oe,Ae,f.colorSpace,f.isVideoTexture);De(k,f);let re;const Ue=f.mipmaps,x=f.isVideoTexture!==!0,J=Ee.__version===void 0||q===!0,ne=G.dataReady,le=y(f,Q);if(f.isDepthTexture)ve=T(f.format===bn,f.type),J&&(x?t.texStorage2D(e.TEXTURE_2D,1,ve,Q.width,Q.height):t.texImage2D(e.TEXTURE_2D,0,ve,Q.width,Q.height,0,oe,Ae,null));else if(f.isDataTexture)if(Ue.length>0){x&&J&&t.texStorage2D(e.TEXTURE_2D,le,ve,Ue[0].width,Ue[0].height);for(let Z=0,Y=Ue.length;Z<Y;Z++)re=Ue[Z],x?ne&&t.texSubImage2D(e.TEXTURE_2D,Z,0,0,re.width,re.height,oe,Ae,re.data):t.texImage2D(e.TEXTURE_2D,Z,ve,re.width,re.height,0,oe,Ae,re.data);f.generateMipmaps=!1}else x?(J&&t.texStorage2D(e.TEXTURE_2D,le,ve,Q.width,Q.height),ne&&He(f,Q,oe,Ae)):t.texImage2D(e.TEXTURE_2D,0,ve,Q.width,Q.height,0,oe,Ae,Q.data);else if(f.isCompressedTexture)if(f.isCompressedArrayTexture){x&&J&&t.texStorage3D(e.TEXTURE_2D_ARRAY,le,ve,Ue[0].width,Ue[0].height,Q.depth);for(let Z=0,Y=Ue.length;Z<Y;Z++)if(re=Ue[Z],f.format!==wt)if(oe!==null)if(x){if(ne)if(f.layerUpdates.size>0){const de=lr(re.width,re.height,f.format,f.type);for(const we of f.layerUpdates){const Ke=re.data.subarray(we*de/re.data.BYTES_PER_ELEMENT,(we+1)*de/re.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,Z,0,0,we,re.width,re.height,1,oe,Ke)}f.clearLayerUpdates()}else t.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,Z,0,0,0,re.width,re.height,Q.depth,oe,re.data)}else t.compressedTexImage3D(e.TEXTURE_2D_ARRAY,Z,ve,re.width,re.height,Q.depth,0,re.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else x?ne&&t.texSubImage3D(e.TEXTURE_2D_ARRAY,Z,0,0,0,re.width,re.height,Q.depth,oe,Ae,re.data):t.texImage3D(e.TEXTURE_2D_ARRAY,Z,ve,re.width,re.height,Q.depth,0,oe,Ae,re.data)}else{x&&J&&t.texStorage2D(e.TEXTURE_2D,le,ve,Ue[0].width,Ue[0].height);for(let Z=0,Y=Ue.length;Z<Y;Z++)re=Ue[Z],f.format!==wt?oe!==null?x?ne&&t.compressedTexSubImage2D(e.TEXTURE_2D,Z,0,0,re.width,re.height,oe,re.data):t.compressedTexImage2D(e.TEXTURE_2D,Z,ve,re.width,re.height,0,re.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):x?ne&&t.texSubImage2D(e.TEXTURE_2D,Z,0,0,re.width,re.height,oe,Ae,re.data):t.texImage2D(e.TEXTURE_2D,Z,ve,re.width,re.height,0,oe,Ae,re.data)}else if(f.isDataArrayTexture)if(x){if(J&&t.texStorage3D(e.TEXTURE_2D_ARRAY,le,ve,Q.width,Q.height,Q.depth),ne)if(f.layerUpdates.size>0){const Z=lr(Q.width,Q.height,f.format,f.type);for(const Y of f.layerUpdates){const de=Q.data.subarray(Y*Z/Q.data.BYTES_PER_ELEMENT,(Y+1)*Z/Q.data.BYTES_PER_ELEMENT);t.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,Y,Q.width,Q.height,1,oe,Ae,de)}f.clearLayerUpdates()}else t.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,oe,Ae,Q.data)}else t.texImage3D(e.TEXTURE_2D_ARRAY,0,ve,Q.width,Q.height,Q.depth,0,oe,Ae,Q.data);else if(f.isData3DTexture)x?(J&&t.texStorage3D(e.TEXTURE_3D,le,ve,Q.width,Q.height,Q.depth),ne&&t.texSubImage3D(e.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,oe,Ae,Q.data)):t.texImage3D(e.TEXTURE_3D,0,ve,Q.width,Q.height,Q.depth,0,oe,Ae,Q.data);else if(f.isFramebufferTexture){if(J)if(x)t.texStorage2D(e.TEXTURE_2D,le,ve,Q.width,Q.height);else{let Z=Q.width,Y=Q.height;for(let de=0;de<le;de++)t.texImage2D(e.TEXTURE_2D,de,ve,Z,Y,0,oe,Ae,null),Z>>=1,Y>>=1}}else if(Ue.length>0){if(x&&J){const Z=it(Ue[0]);t.texStorage2D(e.TEXTURE_2D,le,ve,Z.width,Z.height)}for(let Z=0,Y=Ue.length;Z<Y;Z++)re=Ue[Z],x?ne&&t.texSubImage2D(e.TEXTURE_2D,Z,0,0,oe,Ae,re):t.texImage2D(e.TEXTURE_2D,Z,ve,oe,Ae,re);f.generateMipmaps=!1}else if(x){if(J){const Z=it(Q);t.texStorage2D(e.TEXTURE_2D,le,ve,Z.width,Z.height)}ne&&t.texSubImage2D(e.TEXTURE_2D,0,0,0,oe,Ae,Q)}else t.texImage2D(e.TEXTURE_2D,0,ve,oe,Ae,Q);d(f)&&c(k),Ee.__version=G.version,f.onUpdate&&f.onUpdate(f)}E.__version=f.version}function $(E,f,U){if(f.image.length!==6)return;const k=Ze(E,f),q=f.source;t.bindTexture(e.TEXTURE_CUBE_MAP,E.__webglTexture,e.TEXTURE0+U);const G=i.get(q);if(q.version!==G.__version||k===!0){t.activeTexture(e.TEXTURE0+U);const Ee=nt.getPrimaries(nt.workingColorSpace),te=f.colorSpace===jt?null:nt.getPrimaries(f.colorSpace),me=f.colorSpace===jt||Ee===te?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,f.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,f.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,f.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,me);const ge=f.isCompressedTexture||f.image[0].isCompressedTexture,Q=f.image[0]&&f.image[0].isDataTexture,oe=[];for(let Y=0;Y<6;Y++)!ge&&!Q?oe[Y]=R(f.image[Y],!0,r.maxCubemapSize):oe[Y]=Q?f.image[Y].image:f.image[Y],oe[Y]=st(f,oe[Y]);const Ae=oe[0],ve=a.convert(f.format,f.colorSpace),re=a.convert(f.type),Ue=A(f.internalFormat,ve,re,f.colorSpace),x=f.isVideoTexture!==!0,J=G.__version===void 0||k===!0,ne=q.dataReady;let le=y(f,Ae);De(e.TEXTURE_CUBE_MAP,f);let Z;if(ge){x&&J&&t.texStorage2D(e.TEXTURE_CUBE_MAP,le,Ue,Ae.width,Ae.height);for(let Y=0;Y<6;Y++){Z=oe[Y].mipmaps;for(let de=0;de<Z.length;de++){const we=Z[de];f.format!==wt?ve!==null?x?ne&&t.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,de,0,0,we.width,we.height,ve,we.data):t.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,de,Ue,we.width,we.height,0,we.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):x?ne&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,de,0,0,we.width,we.height,ve,re,we.data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,de,Ue,we.width,we.height,0,ve,re,we.data)}}}else{if(Z=f.mipmaps,x&&J){Z.length>0&&le++;const Y=it(oe[0]);t.texStorage2D(e.TEXTURE_CUBE_MAP,le,Ue,Y.width,Y.height)}for(let Y=0;Y<6;Y++)if(Q){x?ne&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,oe[Y].width,oe[Y].height,ve,re,oe[Y].data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,Ue,oe[Y].width,oe[Y].height,0,ve,re,oe[Y].data);for(let de=0;de<Z.length;de++){const Ke=Z[de].image[Y].image;x?ne&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,de+1,0,0,Ke.width,Ke.height,ve,re,Ke.data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,de+1,Ue,Ke.width,Ke.height,0,ve,re,Ke.data)}}else{x?ne&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,ve,re,oe[Y]):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,Ue,ve,re,oe[Y]);for(let de=0;de<Z.length;de++){const we=Z[de];x?ne&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,de+1,0,0,ve,re,we.image[Y]):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Y,de+1,Ue,ve,re,we.image[Y])}}}d(f)&&c(e.TEXTURE_CUBE_MAP),G.__version=q.version,f.onUpdate&&f.onUpdate(f)}E.__version=f.version}function fe(E,f,U,k,q,G){const Ee=a.convert(U.format,U.colorSpace),te=a.convert(U.type),me=A(U.internalFormat,Ee,te,U.colorSpace),ge=i.get(f),Q=i.get(U);if(Q.__renderTarget=f,!ge.__hasExternalTextures){const oe=Math.max(1,f.width>>G),Ae=Math.max(1,f.height>>G);q===e.TEXTURE_3D||q===e.TEXTURE_2D_ARRAY?t.texImage3D(q,G,me,oe,Ae,f.depth,0,Ee,te,null):t.texImage2D(q,G,me,oe,Ae,0,Ee,te,null)}t.bindFramebuffer(e.FRAMEBUFFER,E),he(f)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,k,q,Q.__webglTexture,0,Qe(f)):(q===e.TEXTURE_2D||q>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&q<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,k,q,Q.__webglTexture,G),t.bindFramebuffer(e.FRAMEBUFFER,null)}function Le(E,f,U){if(e.bindRenderbuffer(e.RENDERBUFFER,E),f.depthBuffer){const k=f.depthTexture,q=k&&k.isDepthTexture?k.type:null,G=T(f.stencilBuffer,q),Ee=f.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,te=Qe(f);he(f)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,te,G,f.width,f.height):U?e.renderbufferStorageMultisample(e.RENDERBUFFER,te,G,f.width,f.height):e.renderbufferStorage(e.RENDERBUFFER,G,f.width,f.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,Ee,e.RENDERBUFFER,E)}else{const k=f.textures;for(let q=0;q<k.length;q++){const G=k[q],Ee=a.convert(G.format,G.colorSpace),te=a.convert(G.type),me=A(G.internalFormat,Ee,te,G.colorSpace),ge=Qe(f);U&&he(f)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,ge,me,f.width,f.height):he(f)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ge,me,f.width,f.height):e.renderbufferStorage(e.RENDERBUFFER,me,f.width,f.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Se(E,f){if(f&&f.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(e.FRAMEBUFFER,E),!(f.depthTexture&&f.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const k=i.get(f.depthTexture);k.__renderTarget=f,(!k.__webglTexture||f.depthTexture.image.width!==f.width||f.depthTexture.image.height!==f.height)&&(f.depthTexture.image.width=f.width,f.depthTexture.image.height=f.height,f.depthTexture.needsUpdate=!0),K(f.depthTexture,0);const q=k.__webglTexture,G=Qe(f);if(f.depthTexture.format===gi)he(f)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,q,0,G):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,q,0);else if(f.depthTexture.format===bn)he(f)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,q,0,G):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,q,0);else throw new Error("Unknown depthTexture format")}function Be(E){const f=i.get(E),U=E.isWebGLCubeRenderTarget===!0;if(f.__boundDepthTexture!==E.depthTexture){const k=E.depthTexture;if(f.__depthDisposeCallback&&f.__depthDisposeCallback(),k){const q=()=>{delete f.__boundDepthTexture,delete f.__depthDisposeCallback,k.removeEventListener("dispose",q)};k.addEventListener("dispose",q),f.__depthDisposeCallback=q}f.__boundDepthTexture=k}if(E.depthTexture&&!f.__autoAllocateDepthBuffer){if(U)throw new Error("target.depthTexture not supported in Cube render targets");const k=E.texture.mipmaps;k&&k.length>0?Se(f.__webglFramebuffer[0],E):Se(f.__webglFramebuffer,E)}else if(U){f.__webglDepthbuffer=[];for(let k=0;k<6;k++)if(t.bindFramebuffer(e.FRAMEBUFFER,f.__webglFramebuffer[k]),f.__webglDepthbuffer[k]===void 0)f.__webglDepthbuffer[k]=e.createRenderbuffer(),Le(f.__webglDepthbuffer[k],E,!1);else{const q=E.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,G=f.__webglDepthbuffer[k];e.bindRenderbuffer(e.RENDERBUFFER,G),e.framebufferRenderbuffer(e.FRAMEBUFFER,q,e.RENDERBUFFER,G)}}else{const k=E.texture.mipmaps;if(k&&k.length>0?t.bindFramebuffer(e.FRAMEBUFFER,f.__webglFramebuffer[0]):t.bindFramebuffer(e.FRAMEBUFFER,f.__webglFramebuffer),f.__webglDepthbuffer===void 0)f.__webglDepthbuffer=e.createRenderbuffer(),Le(f.__webglDepthbuffer,E,!1);else{const q=E.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,G=f.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,G),e.framebufferRenderbuffer(e.FRAMEBUFFER,q,e.RENDERBUFFER,G)}}t.bindFramebuffer(e.FRAMEBUFFER,null)}function ct(E,f,U){const k=i.get(E);f!==void 0&&fe(k.__webglFramebuffer,E,E.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),U!==void 0&&Be(E)}function M(E){const f=E.texture,U=i.get(E),k=i.get(f);E.addEventListener("dispose",I);const q=E.textures,G=E.isWebGLCubeRenderTarget===!0,Ee=q.length>1;if(Ee||(k.__webglTexture===void 0&&(k.__webglTexture=e.createTexture()),k.__version=f.version,o.memory.textures++),G){U.__webglFramebuffer=[];for(let te=0;te<6;te++)if(f.mipmaps&&f.mipmaps.length>0){U.__webglFramebuffer[te]=[];for(let me=0;me<f.mipmaps.length;me++)U.__webglFramebuffer[te][me]=e.createFramebuffer()}else U.__webglFramebuffer[te]=e.createFramebuffer()}else{if(f.mipmaps&&f.mipmaps.length>0){U.__webglFramebuffer=[];for(let te=0;te<f.mipmaps.length;te++)U.__webglFramebuffer[te]=e.createFramebuffer()}else U.__webglFramebuffer=e.createFramebuffer();if(Ee)for(let te=0,me=q.length;te<me;te++){const ge=i.get(q[te]);ge.__webglTexture===void 0&&(ge.__webglTexture=e.createTexture(),o.memory.textures++)}if(E.samples>0&&he(E)===!1){U.__webglMultisampledFramebuffer=e.createFramebuffer(),U.__webglColorRenderbuffer=[],t.bindFramebuffer(e.FRAMEBUFFER,U.__webglMultisampledFramebuffer);for(let te=0;te<q.length;te++){const me=q[te];U.__webglColorRenderbuffer[te]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,U.__webglColorRenderbuffer[te]);const ge=a.convert(me.format,me.colorSpace),Q=a.convert(me.type),oe=A(me.internalFormat,ge,Q,me.colorSpace,E.isXRRenderTarget===!0),Ae=Qe(E);e.renderbufferStorageMultisample(e.RENDERBUFFER,Ae,oe,E.width,E.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+te,e.RENDERBUFFER,U.__webglColorRenderbuffer[te])}e.bindRenderbuffer(e.RENDERBUFFER,null),E.depthBuffer&&(U.__webglDepthRenderbuffer=e.createRenderbuffer(),Le(U.__webglDepthRenderbuffer,E,!0)),t.bindFramebuffer(e.FRAMEBUFFER,null)}}if(G){t.bindTexture(e.TEXTURE_CUBE_MAP,k.__webglTexture),De(e.TEXTURE_CUBE_MAP,f);for(let te=0;te<6;te++)if(f.mipmaps&&f.mipmaps.length>0)for(let me=0;me<f.mipmaps.length;me++)fe(U.__webglFramebuffer[te][me],E,f,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+te,me);else fe(U.__webglFramebuffer[te],E,f,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+te,0);d(f)&&c(e.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ee){for(let te=0,me=q.length;te<me;te++){const ge=q[te],Q=i.get(ge);let oe=e.TEXTURE_2D;(E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(oe=E.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),t.bindTexture(oe,Q.__webglTexture),De(oe,ge),fe(U.__webglFramebuffer,E,ge,e.COLOR_ATTACHMENT0+te,oe,0),d(ge)&&c(oe)}t.unbindTexture()}else{let te=e.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(te=E.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),t.bindTexture(te,k.__webglTexture),De(te,f),f.mipmaps&&f.mipmaps.length>0)for(let me=0;me<f.mipmaps.length;me++)fe(U.__webglFramebuffer[me],E,f,e.COLOR_ATTACHMENT0,te,me);else fe(U.__webglFramebuffer,E,f,e.COLOR_ATTACHMENT0,te,0);d(f)&&c(te),t.unbindTexture()}E.depthBuffer&&Be(E)}function je(E){const f=E.textures;for(let U=0,k=f.length;U<k;U++){const q=f[U];if(d(q)){const G=L(E),Ee=i.get(q).__webglTexture;t.bindTexture(G,Ee),c(G),t.unbindTexture()}}}const Pe=[],be=[];function pe(E){if(E.samples>0){if(he(E)===!1){const f=E.textures,U=E.width,k=E.height;let q=e.COLOR_BUFFER_BIT;const G=E.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,Ee=i.get(E),te=f.length>1;if(te)for(let ge=0;ge<f.length;ge++)t.bindFramebuffer(e.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+ge,e.RENDERBUFFER,null),t.bindFramebuffer(e.FRAMEBUFFER,Ee.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+ge,e.TEXTURE_2D,null,0);t.bindFramebuffer(e.READ_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer);const me=E.texture.mipmaps;me&&me.length>0?t.bindFramebuffer(e.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer[0]):t.bindFramebuffer(e.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer);for(let ge=0;ge<f.length;ge++){if(E.resolveDepthBuffer&&(E.depthBuffer&&(q|=e.DEPTH_BUFFER_BIT),E.stencilBuffer&&E.resolveStencilBuffer&&(q|=e.STENCIL_BUFFER_BIT)),te){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,Ee.__webglColorRenderbuffer[ge]);const Q=i.get(f[ge]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,Q,0)}e.blitFramebuffer(0,0,U,k,0,0,U,k,q,e.NEAREST),l===!0&&(Pe.length=0,be.length=0,Pe.push(e.COLOR_ATTACHMENT0+ge),E.depthBuffer&&E.resolveDepthBuffer===!1&&(Pe.push(G),be.push(G),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,be)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,Pe))}if(t.bindFramebuffer(e.READ_FRAMEBUFFER,null),t.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),te)for(let ge=0;ge<f.length;ge++){t.bindFramebuffer(e.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+ge,e.RENDERBUFFER,Ee.__webglColorRenderbuffer[ge]);const Q=i.get(f[ge]).__webglTexture;t.bindFramebuffer(e.FRAMEBUFFER,Ee.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+ge,e.TEXTURE_2D,Q,0)}t.bindFramebuffer(e.DRAW_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer)}else if(E.depthBuffer&&E.resolveDepthBuffer===!1&&l){const f=E.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[f])}}}function Qe(E){return Math.min(r.maxSamples,E.samples)}function he(E){const f=i.get(E);return E.samples>0&&n.has("WEBGL_multisampled_render_to_texture")===!0&&f.__useRenderToTexture!==!1}function Ie(E){const f=o.render.frame;_.get(E)!==f&&(_.set(E,f),E.update())}function st(E,f){const U=E.colorSpace,k=E.format,q=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||U!==gt&&U!==jt&&(nt.getTransfer(U)===$e?(k!==wt||q!==Kt)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",U)),f}function it(E){return typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement?(u.width=E.naturalWidth||E.width,u.height=E.naturalHeight||E.height):typeof VideoFrame<"u"&&E instanceof VideoFrame?(u.width=E.displayWidth,u.height=E.displayHeight):(u.width=E.width,u.height=E.height),u}this.allocateTextureUnit=X,this.resetTextureUnits=B,this.setTexture2D=K,this.setTexture2DArray=V,this.setTexture3D=ee,this.setTextureCube=H,this.rebindTextures=ct,this.setupRenderTarget=M,this.updateRenderTargetMipmap=je,this.updateMultisampleRenderTarget=pe,this.setupDepthRenderbuffer=Be,this.setupFrameBufferTexture=fe,this.useMultisampledRTT=he}function Vu(e,n){function t(i,r=jt){let a;const o=nt.getTransfer(r);if(i===Kt)return e.UNSIGNED_BYTE;if(i===$r)return e.UNSIGNED_SHORT_4_4_4_4;if(i===Zr)return e.UNSIGNED_SHORT_5_5_5_1;if(i===so)return e.UNSIGNED_INT_5_9_9_9_REV;if(i===co)return e.UNSIGNED_INT_10F_11F_11F_REV;if(i===lo)return e.BYTE;if(i===fo)return e.SHORT;if(i===wn)return e.UNSIGNED_SHORT;if(i===Qr)return e.INT;if(i===gn)return e.UNSIGNED_INT;if(i===kt)return e.FLOAT;if(i===Dn)return e.HALF_FLOAT;if(i===uo)return e.ALPHA;if(i===po)return e.RGB;if(i===wt)return e.RGBA;if(i===gi)return e.DEPTH_COMPONENT;if(i===bn)return e.DEPTH_STENCIL;if(i===ho)return e.RED;if(i===Jr)return e.RED_INTEGER;if(i===mo)return e.RG;if(i===ea)return e.RG_INTEGER;if(i===ta)return e.RGBA_INTEGER;if(i===Bn||i===Hn||i===Gn||i===Vn)if(o===$e)if(a=n.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(i===Bn)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Hn)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Gn)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Vn)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=n.get("WEBGL_compressed_texture_s3tc"),a!==null){if(i===Bn)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Hn)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Gn)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Vn)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Pi||i===Di||i===Ui||i===Ii)if(a=n.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(i===Pi)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Di)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Ui)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ii)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===yi||i===Ni||i===Oi)if(a=n.get("WEBGL_compressed_texture_etc"),a!==null){if(i===yi||i===Ni)return o===$e?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(i===Oi)return o===$e?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Fi||i===Bi||i===Hi||i===Gi||i===Vi||i===ki||i===zi||i===Wi||i===Xi||i===Ki||i===Yi||i===qi||i===$i||i===Zi)if(a=n.get("WEBGL_compressed_texture_astc"),a!==null){if(i===Fi)return o===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Bi)return o===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Hi)return o===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Gi)return o===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Vi)return o===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===ki)return o===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===zi)return o===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Wi)return o===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Xi)return o===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ki)return o===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Yi)return o===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===qi)return o===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===$i)return o===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Zi)return o===$e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===ji||i===Qi||i===Ji)if(a=n.get("EXT_texture_compression_bptc"),a!==null){if(i===ji)return o===$e?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Qi)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Ji)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===er||i===tr||i===nr||i===ir)if(a=n.get("EXT_texture_compression_rgtc"),a!==null){if(i===er)return a.COMPRESSED_RED_RGTC1_EXT;if(i===tr)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===nr)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===ir)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===_n?e.UNSIGNED_INT_24_8:e[i]!==void 0?e[i]:null}return{convert:t}}const ku=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,zu=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Wu{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(n,t){if(this.texture===null){const i=new jr(n.texture);(n.depthNear!==t.depthNear||n.depthFar!==t.depthFar)&&(this.depthNear=n.depthNear,this.depthFar=n.depthFar),this.texture=i}}getMesh(n){if(this.texture!==null&&this.mesh===null){const t=n.cameras[0].viewport,i=new Yt({vertexShader:ku,fragmentShader:zu,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new rt(new Ei(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Xu extends Pa{constructor(n,t){super();const i=this;let r=null,a=1,o=null,s="local-floor",l=1,u=null,_=null,p=null,m=null,S=null,w=null;const R=typeof XRWebGLBinding<"u",d=new Wu,c={},L=t.getContextAttributes();let A=null,T=null;const y=[],b=[],I=new lt;let z=null;const v=new pn;v.viewport=new pt;const g=new pn;g.viewport=new pt;const P=[v,g],B=new Da;let X=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(W){let $=y[W];return $===void 0&&($=new Fn,y[W]=$),$.getTargetRaySpace()},this.getControllerGrip=function(W){let $=y[W];return $===void 0&&($=new Fn,y[W]=$),$.getGripSpace()},this.getHand=function(W){let $=y[W];return $===void 0&&($=new Fn,y[W]=$),$.getHandSpace()};function K(W){const $=b.indexOf(W.inputSource);if($===-1)return;const fe=y[$];fe!==void 0&&(fe.update(W.inputSource,W.frame,u||o),fe.dispatchEvent({type:W.type,data:W.inputSource}))}function V(){r.removeEventListener("select",K),r.removeEventListener("selectstart",K),r.removeEventListener("selectend",K),r.removeEventListener("squeeze",K),r.removeEventListener("squeezestart",K),r.removeEventListener("squeezeend",K),r.removeEventListener("end",V),r.removeEventListener("inputsourceschange",ee);for(let W=0;W<y.length;W++){const $=b[W];$!==null&&(b[W]=null,y[W].disconnect($))}X=null,F=null,d.reset();for(const W in c)delete c[W];n.setRenderTarget(A),S=null,m=null,p=null,r=null,T=null,He.stop(),i.isPresenting=!1,n.setPixelRatio(z),n.setSize(I.width,I.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(W){a=W,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(W){s=W,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return u||o},this.setReferenceSpace=function(W){u=W},this.getBaseLayer=function(){return m!==null?m:S},this.getBinding=function(){return p===null&&R&&(p=new XRWebGLBinding(r,t)),p},this.getFrame=function(){return w},this.getSession=function(){return r},this.setSession=async function(W){if(r=W,r!==null){if(A=n.getRenderTarget(),r.addEventListener("select",K),r.addEventListener("selectstart",K),r.addEventListener("selectend",K),r.addEventListener("squeeze",K),r.addEventListener("squeezestart",K),r.addEventListener("squeezeend",K),r.addEventListener("end",V),r.addEventListener("inputsourceschange",ee),L.xrCompatible!==!0&&await t.makeXRCompatible(),z=n.getPixelRatio(),n.getSize(I),R&&"createProjectionLayer"in XRWebGLBinding.prototype){let fe=null,Le=null,Se=null;L.depth&&(Se=L.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,fe=L.stencil?bn:gi,Le=L.stencil?_n:gn);const Be={colorFormat:t.RGBA8,depthFormat:Se,scaleFactor:a};p=this.getBinding(),m=p.createProjectionLayer(Be),r.updateRenderState({layers:[m]}),n.setPixelRatio(1),n.setSize(m.textureWidth,m.textureHeight,!1),T=new nn(m.textureWidth,m.textureHeight,{format:wt,type:Kt,depthTexture:new zr(m.textureWidth,m.textureHeight,Le,void 0,void 0,void 0,void 0,void 0,void 0,fe),stencilBuffer:L.stencil,colorSpace:n.outputColorSpace,samples:L.antialias?4:0,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1})}else{const fe={antialias:L.antialias,alpha:!0,depth:L.depth,stencil:L.stencil,framebufferScaleFactor:a};S=new XRWebGLLayer(r,t,fe),r.updateRenderState({baseLayer:S}),n.setPixelRatio(1),n.setSize(S.framebufferWidth,S.framebufferHeight,!1),T=new nn(S.framebufferWidth,S.framebufferHeight,{format:wt,type:Kt,colorSpace:n.outputColorSpace,stencilBuffer:L.stencil,resolveDepthBuffer:S.ignoreDepthValues===!1,resolveStencilBuffer:S.ignoreDepthValues===!1})}T.isXRRenderTarget=!0,this.setFoveation(l),u=null,o=await r.requestReferenceSpace(s),He.setContext(r),He.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return d.getDepthTexture()};function ee(W){for(let $=0;$<W.removed.length;$++){const fe=W.removed[$],Le=b.indexOf(fe);Le>=0&&(b[Le]=null,y[Le].disconnect(fe))}for(let $=0;$<W.added.length;$++){const fe=W.added[$];let Le=b.indexOf(fe);if(Le===-1){for(let Be=0;Be<y.length;Be++)if(Be>=b.length){b.push(fe),Le=Be;break}else if(b[Be]===null){b[Be]=fe,Le=Be;break}if(Le===-1)break}const Se=y[Le];Se&&Se.connect(fe)}}const H=new Ne,ce=new Ne;function _e(W,$,fe){H.setFromMatrixPosition($.matrixWorld),ce.setFromMatrixPosition(fe.matrixWorld);const Le=H.distanceTo(ce),Se=$.projectionMatrix.elements,Be=fe.projectionMatrix.elements,ct=Se[14]/(Se[10]-1),M=Se[14]/(Se[10]+1),je=(Se[9]+1)/Se[5],Pe=(Se[9]-1)/Se[5],be=(Se[8]-1)/Se[0],pe=(Be[8]+1)/Be[0],Qe=ct*be,he=ct*pe,Ie=Le/(-be+pe),st=Ie*-be;if($.matrixWorld.decompose(W.position,W.quaternion,W.scale),W.translateX(st),W.translateZ(Ie),W.matrixWorld.compose(W.position,W.quaternion,W.scale),W.matrixWorldInverse.copy(W.matrixWorld).invert(),Se[10]===-1)W.projectionMatrix.copy($.projectionMatrix),W.projectionMatrixInverse.copy($.projectionMatrixInverse);else{const it=ct+Ie,E=M+Ie,f=Qe-st,U=he+(Le-st),k=je*M/E*it,q=Pe*M/E*it;W.projectionMatrix.makePerspective(f,U,k,q,it,E),W.projectionMatrixInverse.copy(W.projectionMatrix).invert()}}function Re(W,$){$===null?W.matrixWorld.copy(W.matrix):W.matrixWorld.multiplyMatrices($.matrixWorld,W.matrix),W.matrixWorldInverse.copy(W.matrixWorld).invert()}this.updateCamera=function(W){if(r===null)return;let $=W.near,fe=W.far;d.texture!==null&&(d.depthNear>0&&($=d.depthNear),d.depthFar>0&&(fe=d.depthFar)),B.near=g.near=v.near=$,B.far=g.far=v.far=fe,(X!==B.near||F!==B.far)&&(r.updateRenderState({depthNear:B.near,depthFar:B.far}),X=B.near,F=B.far),B.layers.mask=W.layers.mask|6,v.layers.mask=B.layers.mask&3,g.layers.mask=B.layers.mask&5;const Le=W.parent,Se=B.cameras;Re(B,Le);for(let Be=0;Be<Se.length;Be++)Re(Se[Be],Le);Se.length===2?_e(B,v,g):B.projectionMatrix.copy(v.projectionMatrix),De(W,B,Le)};function De(W,$,fe){fe===null?W.matrix.copy($.matrixWorld):(W.matrix.copy(fe.matrixWorld),W.matrix.invert(),W.matrix.multiply($.matrixWorld)),W.matrix.decompose(W.position,W.quaternion,W.scale),W.updateMatrixWorld(!0),W.projectionMatrix.copy($.projectionMatrix),W.projectionMatrixInverse.copy($.projectionMatrixInverse),W.isPerspectiveCamera&&(W.fov=Ua*2*Math.atan(1/W.projectionMatrix.elements[5]),W.zoom=1)}this.getCamera=function(){return B},this.getFoveation=function(){if(!(m===null&&S===null))return l},this.setFoveation=function(W){l=W,m!==null&&(m.fixedFoveation=W),S!==null&&S.fixedFoveation!==void 0&&(S.fixedFoveation=W)},this.hasDepthSensing=function(){return d.texture!==null},this.getDepthSensingMesh=function(){return d.getMesh(B)},this.getCameraTexture=function(W){return c[W]};let Ze=null;function Ye(W,$){if(_=$.getViewerPose(u||o),w=$,_!==null){const fe=_.views;S!==null&&(n.setRenderTargetFramebuffer(T,S.framebuffer),n.setRenderTarget(T));let Le=!1;fe.length!==B.cameras.length&&(B.cameras.length=0,Le=!0);for(let M=0;M<fe.length;M++){const je=fe[M];let Pe=null;if(S!==null)Pe=S.getViewport(je);else{const pe=p.getViewSubImage(m,je);Pe=pe.viewport,M===0&&(n.setRenderTargetTextures(T,pe.colorTexture,pe.depthStencilTexture),n.setRenderTarget(T))}let be=P[M];be===void 0&&(be=new pn,be.layers.enable(M),be.viewport=new pt,P[M]=be),be.matrix.fromArray(je.transform.matrix),be.matrix.decompose(be.position,be.quaternion,be.scale),be.projectionMatrix.fromArray(je.projectionMatrix),be.projectionMatrixInverse.copy(be.projectionMatrix).invert(),be.viewport.set(Pe.x,Pe.y,Pe.width,Pe.height),M===0&&(B.matrix.copy(be.matrix),B.matrix.decompose(B.position,B.quaternion,B.scale)),Le===!0&&B.cameras.push(be)}const Se=r.enabledFeatures;if(Se&&Se.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&R){p=i.getBinding();const M=p.getDepthInformation(fe[0]);M&&M.isValid&&M.texture&&d.init(M,r.renderState)}if(Se&&Se.includes("camera-access")&&R){n.state.unbindTexture(),p=i.getBinding();for(let M=0;M<fe.length;M++){const je=fe[M].camera;if(je){let Pe=c[je];Pe||(Pe=new jr,c[je]=Pe);const be=p.getCameraImage(je);Pe.sourceTexture=be}}}}for(let fe=0;fe<y.length;fe++){const Le=b[fe],Se=y[fe];Le!==null&&Se!==void 0&&Se.update(Le,$,u||o)}Ze&&Ze(W,$),$.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:$}),w=null}const He=new ha;He.setAnimationLoop(Ye),this.setAnimationLoop=function(W){Ze=W},this.dispose=function(){}}}const Ft=new ra,Ku=new Dt;function Yu(e,n){function t(d,c){d.matrixAutoUpdate===!0&&d.updateMatrix(),c.value.copy(d.matrix)}function i(d,c){c.color.getRGB(d.fogColor.value,ia(e)),c.isFog?(d.fogNear.value=c.near,d.fogFar.value=c.far):c.isFogExp2&&(d.fogDensity.value=c.density)}function r(d,c,L,A,T){c.isMeshBasicMaterial||c.isMeshLambertMaterial?a(d,c):c.isMeshToonMaterial?(a(d,c),p(d,c)):c.isMeshPhongMaterial?(a(d,c),_(d,c)):c.isMeshStandardMaterial?(a(d,c),m(d,c),c.isMeshPhysicalMaterial&&S(d,c,T)):c.isMeshMatcapMaterial?(a(d,c),w(d,c)):c.isMeshDepthMaterial?a(d,c):c.isMeshDistanceMaterial?(a(d,c),R(d,c)):c.isMeshNormalMaterial?a(d,c):c.isLineBasicMaterial?(o(d,c),c.isLineDashedMaterial&&s(d,c)):c.isPointsMaterial?l(d,c,L,A):c.isSpriteMaterial?u(d,c):c.isShadowMaterial?(d.color.value.copy(c.color),d.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}function a(d,c){d.opacity.value=c.opacity,c.color&&d.diffuse.value.copy(c.color),c.emissive&&d.emissive.value.copy(c.emissive).multiplyScalar(c.emissiveIntensity),c.map&&(d.map.value=c.map,t(c.map,d.mapTransform)),c.alphaMap&&(d.alphaMap.value=c.alphaMap,t(c.alphaMap,d.alphaMapTransform)),c.bumpMap&&(d.bumpMap.value=c.bumpMap,t(c.bumpMap,d.bumpMapTransform),d.bumpScale.value=c.bumpScale,c.side===_t&&(d.bumpScale.value*=-1)),c.normalMap&&(d.normalMap.value=c.normalMap,t(c.normalMap,d.normalMapTransform),d.normalScale.value.copy(c.normalScale),c.side===_t&&d.normalScale.value.negate()),c.displacementMap&&(d.displacementMap.value=c.displacementMap,t(c.displacementMap,d.displacementMapTransform),d.displacementScale.value=c.displacementScale,d.displacementBias.value=c.displacementBias),c.emissiveMap&&(d.emissiveMap.value=c.emissiveMap,t(c.emissiveMap,d.emissiveMapTransform)),c.specularMap&&(d.specularMap.value=c.specularMap,t(c.specularMap,d.specularMapTransform)),c.alphaTest>0&&(d.alphaTest.value=c.alphaTest);const L=n.get(c),A=L.envMap,T=L.envMapRotation;A&&(d.envMap.value=A,Ft.copy(T),Ft.x*=-1,Ft.y*=-1,Ft.z*=-1,A.isCubeTexture&&A.isRenderTargetTexture===!1&&(Ft.y*=-1,Ft.z*=-1),d.envMapRotation.value.setFromMatrix4(Ku.makeRotationFromEuler(Ft)),d.flipEnvMap.value=A.isCubeTexture&&A.isRenderTargetTexture===!1?-1:1,d.reflectivity.value=c.reflectivity,d.ior.value=c.ior,d.refractionRatio.value=c.refractionRatio),c.lightMap&&(d.lightMap.value=c.lightMap,d.lightMapIntensity.value=c.lightMapIntensity,t(c.lightMap,d.lightMapTransform)),c.aoMap&&(d.aoMap.value=c.aoMap,d.aoMapIntensity.value=c.aoMapIntensity,t(c.aoMap,d.aoMapTransform))}function o(d,c){d.diffuse.value.copy(c.color),d.opacity.value=c.opacity,c.map&&(d.map.value=c.map,t(c.map,d.mapTransform))}function s(d,c){d.dashSize.value=c.dashSize,d.totalSize.value=c.dashSize+c.gapSize,d.scale.value=c.scale}function l(d,c,L,A){d.diffuse.value.copy(c.color),d.opacity.value=c.opacity,d.size.value=c.size*L,d.scale.value=A*.5,c.map&&(d.map.value=c.map,t(c.map,d.uvTransform)),c.alphaMap&&(d.alphaMap.value=c.alphaMap,t(c.alphaMap,d.alphaMapTransform)),c.alphaTest>0&&(d.alphaTest.value=c.alphaTest)}function u(d,c){d.diffuse.value.copy(c.color),d.opacity.value=c.opacity,d.rotation.value=c.rotation,c.map&&(d.map.value=c.map,t(c.map,d.mapTransform)),c.alphaMap&&(d.alphaMap.value=c.alphaMap,t(c.alphaMap,d.alphaMapTransform)),c.alphaTest>0&&(d.alphaTest.value=c.alphaTest)}function _(d,c){d.specular.value.copy(c.specular),d.shininess.value=Math.max(c.shininess,1e-4)}function p(d,c){c.gradientMap&&(d.gradientMap.value=c.gradientMap)}function m(d,c){d.metalness.value=c.metalness,c.metalnessMap&&(d.metalnessMap.value=c.metalnessMap,t(c.metalnessMap,d.metalnessMapTransform)),d.roughness.value=c.roughness,c.roughnessMap&&(d.roughnessMap.value=c.roughnessMap,t(c.roughnessMap,d.roughnessMapTransform)),c.envMap&&(d.envMapIntensity.value=c.envMapIntensity)}function S(d,c,L){d.ior.value=c.ior,c.sheen>0&&(d.sheenColor.value.copy(c.sheenColor).multiplyScalar(c.sheen),d.sheenRoughness.value=c.sheenRoughness,c.sheenColorMap&&(d.sheenColorMap.value=c.sheenColorMap,t(c.sheenColorMap,d.sheenColorMapTransform)),c.sheenRoughnessMap&&(d.sheenRoughnessMap.value=c.sheenRoughnessMap,t(c.sheenRoughnessMap,d.sheenRoughnessMapTransform))),c.clearcoat>0&&(d.clearcoat.value=c.clearcoat,d.clearcoatRoughness.value=c.clearcoatRoughness,c.clearcoatMap&&(d.clearcoatMap.value=c.clearcoatMap,t(c.clearcoatMap,d.clearcoatMapTransform)),c.clearcoatRoughnessMap&&(d.clearcoatRoughnessMap.value=c.clearcoatRoughnessMap,t(c.clearcoatRoughnessMap,d.clearcoatRoughnessMapTransform)),c.clearcoatNormalMap&&(d.clearcoatNormalMap.value=c.clearcoatNormalMap,t(c.clearcoatNormalMap,d.clearcoatNormalMapTransform),d.clearcoatNormalScale.value.copy(c.clearcoatNormalScale),c.side===_t&&d.clearcoatNormalScale.value.negate())),c.dispersion>0&&(d.dispersion.value=c.dispersion),c.iridescence>0&&(d.iridescence.value=c.iridescence,d.iridescenceIOR.value=c.iridescenceIOR,d.iridescenceThicknessMinimum.value=c.iridescenceThicknessRange[0],d.iridescenceThicknessMaximum.value=c.iridescenceThicknessRange[1],c.iridescenceMap&&(d.iridescenceMap.value=c.iridescenceMap,t(c.iridescenceMap,d.iridescenceMapTransform)),c.iridescenceThicknessMap&&(d.iridescenceThicknessMap.value=c.iridescenceThicknessMap,t(c.iridescenceThicknessMap,d.iridescenceThicknessMapTransform))),c.transmission>0&&(d.transmission.value=c.transmission,d.transmissionSamplerMap.value=L.texture,d.transmissionSamplerSize.value.set(L.width,L.height),c.transmissionMap&&(d.transmissionMap.value=c.transmissionMap,t(c.transmissionMap,d.transmissionMapTransform)),d.thickness.value=c.thickness,c.thicknessMap&&(d.thicknessMap.value=c.thicknessMap,t(c.thicknessMap,d.thicknessMapTransform)),d.attenuationDistance.value=c.attenuationDistance,d.attenuationColor.value.copy(c.attenuationColor)),c.anisotropy>0&&(d.anisotropyVector.value.set(c.anisotropy*Math.cos(c.anisotropyRotation),c.anisotropy*Math.sin(c.anisotropyRotation)),c.anisotropyMap&&(d.anisotropyMap.value=c.anisotropyMap,t(c.anisotropyMap,d.anisotropyMapTransform))),d.specularIntensity.value=c.specularIntensity,d.specularColor.value.copy(c.specularColor),c.specularColorMap&&(d.specularColorMap.value=c.specularColorMap,t(c.specularColorMap,d.specularColorMapTransform)),c.specularIntensityMap&&(d.specularIntensityMap.value=c.specularIntensityMap,t(c.specularIntensityMap,d.specularIntensityMapTransform))}function w(d,c){c.matcap&&(d.matcap.value=c.matcap)}function R(d,c){const L=n.get(c).light;d.referencePosition.value.setFromMatrixPosition(L.matrixWorld),d.nearDistance.value=L.shadow.camera.near,d.farDistance.value=L.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function qu(e,n,t,i){let r={},a={},o=[];const s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function l(L,A){const T=A.program;i.uniformBlockBinding(L,T)}function u(L,A){let T=r[L.id];T===void 0&&(w(L),T=_(L),r[L.id]=T,L.addEventListener("dispose",d));const y=A.program;i.updateUBOMapping(L,y);const b=n.render.frame;a[L.id]!==b&&(m(L),a[L.id]=b)}function _(L){const A=p();L.__bindingPointIndex=A;const T=e.createBuffer(),y=L.__size,b=L.usage;return e.bindBuffer(e.UNIFORM_BUFFER,T),e.bufferData(e.UNIFORM_BUFFER,y,b),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,A,T),T}function p(){for(let L=0;L<s;L++)if(o.indexOf(L)===-1)return o.push(L),L;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function m(L){const A=r[L.id],T=L.uniforms,y=L.__cache;e.bindBuffer(e.UNIFORM_BUFFER,A);for(let b=0,I=T.length;b<I;b++){const z=Array.isArray(T[b])?T[b]:[T[b]];for(let v=0,g=z.length;v<g;v++){const P=z[v];if(S(P,b,v,y)===!0){const B=P.__offset,X=Array.isArray(P.value)?P.value:[P.value];let F=0;for(let K=0;K<X.length;K++){const V=X[K],ee=R(V);typeof V=="number"||typeof V=="boolean"?(P.__data[0]=V,e.bufferSubData(e.UNIFORM_BUFFER,B+F,P.__data)):V.isMatrix3?(P.__data[0]=V.elements[0],P.__data[1]=V.elements[1],P.__data[2]=V.elements[2],P.__data[3]=0,P.__data[4]=V.elements[3],P.__data[5]=V.elements[4],P.__data[6]=V.elements[5],P.__data[7]=0,P.__data[8]=V.elements[6],P.__data[9]=V.elements[7],P.__data[10]=V.elements[8],P.__data[11]=0):(V.toArray(P.__data,F),F+=ee.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,B,P.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function S(L,A,T,y){const b=L.value,I=A+"_"+T;if(y[I]===void 0)return typeof b=="number"||typeof b=="boolean"?y[I]=b:y[I]=b.clone(),!0;{const z=y[I];if(typeof b=="number"||typeof b=="boolean"){if(z!==b)return y[I]=b,!0}else if(z.equals(b)===!1)return z.copy(b),!0}return!1}function w(L){const A=L.uniforms;let T=0;const y=16;for(let I=0,z=A.length;I<z;I++){const v=Array.isArray(A[I])?A[I]:[A[I]];for(let g=0,P=v.length;g<P;g++){const B=v[g],X=Array.isArray(B.value)?B.value:[B.value];for(let F=0,K=X.length;F<K;F++){const V=X[F],ee=R(V),H=T%y,ce=H%ee.boundary,_e=H+ce;T+=ce,_e!==0&&y-_e<ee.storage&&(T+=y-_e),B.__data=new Float32Array(ee.storage/Float32Array.BYTES_PER_ELEMENT),B.__offset=T,T+=ee.storage}}}const b=T%y;return b>0&&(T+=y-b),L.__size=T,L.__cache={},this}function R(L){const A={boundary:0,storage:0};return typeof L=="number"||typeof L=="boolean"?(A.boundary=4,A.storage=4):L.isVector2?(A.boundary=8,A.storage=8):L.isVector3||L.isColor?(A.boundary=16,A.storage=12):L.isVector4?(A.boundary=16,A.storage=16):L.isMatrix3?(A.boundary=48,A.storage=48):L.isMatrix4?(A.boundary=64,A.storage=64):L.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",L),A}function d(L){const A=L.target;A.removeEventListener("dispose",d);const T=o.indexOf(A.__bindingPointIndex);o.splice(T,1),e.deleteBuffer(r[A.id]),delete r[A.id],delete a[A.id]}function c(){for(const L in r)e.deleteBuffer(r[L]);o=[],r={},a={}}return{bind:l,update:u,dispose:c}}class $u{constructor(n={}){const{canvas:t=Ca(),context:i=null,depth:r=!0,stencil:a=!1,alpha:o=!1,antialias:s=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:u=!1,powerPreference:_="default",failIfMajorPerformanceCaveat:p=!1,reversedDepthBuffer:m=!1}=n;this.isWebGLRenderer=!0;let S;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");S=i.getContextAttributes().alpha}else S=o;const w=new Uint32Array(4),R=new Int32Array(4);let d=null,c=null;const L=[],A=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=It,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const T=this;let y=!1;this._outputColorSpace=tn;let b=0,I=0,z=null,v=-1,g=null;const P=new pt,B=new pt;let X=null;const F=new ke(0);let K=0,V=t.width,ee=t.height,H=1,ce=null,_e=null;const Re=new pt(0,0,V,ee),De=new pt(0,0,V,ee);let Ze=!1;const Ye=new kr;let He=!1,W=!1;const $=new Dt,fe=new Ne,Le=new pt,Se={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Be=!1;function ct(){return z===null?H:1}let M=i;function je(h,C){return t.getContext(h,C)}try{const h={alpha:!0,depth:r,stencil:a,antialias:s,premultipliedAlpha:l,preserveDrawingBuffer:u,powerPreference:_,failIfMajorPerformanceCaveat:p};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${La}`),t.addEventListener("webglcontextlost",ne,!1),t.addEventListener("webglcontextrestored",le,!1),t.addEventListener("webglcontextcreationerror",Z,!1),M===null){const C="webgl2";if(M=je(C,h),M===null)throw je(C)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(h){throw console.error("THREE.WebGLRenderer: "+h.message),h}let Pe,be,pe,Qe,he,Ie,st,it,E,f,U,k,q,G,Ee,te,me,ge,Q,oe,Ae,ve,re,Ue;function x(){Pe=new af(M),Pe.init(),ve=new Vu(M,Pe),be=new jl(M,Pe,n,ve),pe=new Hu(M,Pe),be.reversedDepthBuffer&&m&&pe.buffers.depth.setReversed(!0),Qe=new cf(M),he=new bu,Ie=new Gu(M,Pe,pe,he,be,ve,Qe),st=new Jl(T),it=new rf(T),E=new ps(M),re=new $l(M,E),f=new of(M,E,Qe,re),U=new ff(M,f,E,Qe),Q=new lf(M,be,Ie),te=new Ql(he),k=new Ru(T,st,it,Pe,be,re,te),q=new Yu(T,he),G=new Lu,Ee=new yu(Pe),ge=new ql(T,st,it,pe,U,S,l),me=new Fu(T,U,be),Ue=new qu(M,Qe,be,pe),oe=new Zl(M,Pe,Qe),Ae=new sf(M,Pe,Qe),Qe.programs=k.programs,T.capabilities=be,T.extensions=Pe,T.properties=he,T.renderLists=G,T.shadowMap=me,T.state=pe,T.info=Qe}x();const J=new Xu(T,M);this.xr=J,this.getContext=function(){return M},this.getContextAttributes=function(){return M.getContextAttributes()},this.forceContextLoss=function(){const h=Pe.get("WEBGL_lose_context");h&&h.loseContext()},this.forceContextRestore=function(){const h=Pe.get("WEBGL_lose_context");h&&h.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(h){h!==void 0&&(H=h,this.setSize(V,ee,!1))},this.getSize=function(h){return h.set(V,ee)},this.setSize=function(h,C,N=!0){if(J.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}V=h,ee=C,t.width=Math.floor(h*H),t.height=Math.floor(C*H),N===!0&&(t.style.width=h+"px",t.style.height=C+"px"),this.setViewport(0,0,h,C)},this.getDrawingBufferSize=function(h){return h.set(V*H,ee*H).floor()},this.setDrawingBufferSize=function(h,C,N){V=h,ee=C,H=N,t.width=Math.floor(h*N),t.height=Math.floor(C*N),this.setViewport(0,0,h,C)},this.getCurrentViewport=function(h){return h.copy(P)},this.getViewport=function(h){return h.copy(Re)},this.setViewport=function(h,C,N,O){h.isVector4?Re.set(h.x,h.y,h.z,h.w):Re.set(h,C,N,O),pe.viewport(P.copy(Re).multiplyScalar(H).round())},this.getScissor=function(h){return h.copy(De)},this.setScissor=function(h,C,N,O){h.isVector4?De.set(h.x,h.y,h.z,h.w):De.set(h,C,N,O),pe.scissor(B.copy(De).multiplyScalar(H).round())},this.getScissorTest=function(){return Ze},this.setScissorTest=function(h){pe.setScissorTest(Ze=h)},this.setOpaqueSort=function(h){ce=h},this.setTransparentSort=function(h){_e=h},this.getClearColor=function(h){return h.copy(ge.getClearColor())},this.setClearColor=function(){ge.setClearColor(...arguments)},this.getClearAlpha=function(){return ge.getClearAlpha()},this.setClearAlpha=function(){ge.setClearAlpha(...arguments)},this.clear=function(h=!0,C=!0,N=!0){let O=0;if(h){let D=!1;if(z!==null){const j=z.texture.format;D=j===ta||j===ea||j===Jr}if(D){const j=z.texture.type,ae=j===Kt||j===gn||j===wn||j===_n||j===$r||j===Zr,ue=ge.getClearColor(),se=ge.getClearAlpha(),xe=ue.r,Ce=ue.g,Te=ue.b;ae?(w[0]=xe,w[1]=Ce,w[2]=Te,w[3]=se,M.clearBufferuiv(M.COLOR,0,w)):(R[0]=xe,R[1]=Ce,R[2]=Te,R[3]=se,M.clearBufferiv(M.COLOR,0,R))}else O|=M.COLOR_BUFFER_BIT}C&&(O|=M.DEPTH_BUFFER_BIT),N&&(O|=M.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),M.clear(O)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ne,!1),t.removeEventListener("webglcontextrestored",le,!1),t.removeEventListener("webglcontextcreationerror",Z,!1),ge.dispose(),G.dispose(),Ee.dispose(),he.dispose(),st.dispose(),it.dispose(),U.dispose(),re.dispose(),Ue.dispose(),k.dispose(),J.dispose(),J.removeEventListener("sessionstart",Tt),J.removeEventListener("sessionend",xi),yt.stop()};function ne(h){h.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),y=!0}function le(){console.log("THREE.WebGLRenderer: Context Restored."),y=!1;const h=Qe.autoReset,C=me.enabled,N=me.autoUpdate,O=me.needsUpdate,D=me.type;x(),Qe.autoReset=h,me.enabled=C,me.autoUpdate=N,me.needsUpdate=O,me.type=D}function Z(h){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",h.statusMessage)}function Y(h){const C=h.target;C.removeEventListener("dispose",Y),de(C)}function de(h){we(h),he.remove(h)}function we(h){const C=he.get(h).programs;C!==void 0&&(C.forEach(function(N){k.releaseProgram(N)}),h.isShaderMaterial&&k.releaseShaderCache(h))}this.renderBufferDirect=function(h,C,N,O,D,j){C===null&&(C=Se);const ae=D.isMesh&&D.matrixWorld.determinant()<0,ue=Ta(h,C,N,O,D);pe.setMaterial(O,ae);let se=N.index,xe=1;if(O.wireframe===!0){if(se=f.getWireframeAttribute(N),se===void 0)return;xe=2}const Ce=N.drawRange,Te=N.attributes.position;let Fe=Ce.start*xe,We=(Ce.start+Ce.count)*xe;j!==null&&(Fe=Math.max(Fe,j.start*xe),We=Math.min(We,(j.start+j.count)*xe)),se!==null?(Fe=Math.max(Fe,0),We=Math.min(We,se.count)):Te!=null&&(Fe=Math.max(Fe,0),We=Math.min(We,Te.count));const tt=We-Fe;if(tt<0||tt===1/0)return;re.setup(D,O,ue,N,se);let qe,Xe=oe;if(se!==null&&(qe=E.get(se),Xe=Ae,Xe.setIndex(qe)),D.isMesh)O.wireframe===!0?(pe.setLineWidth(O.wireframeLinewidth*ct()),Xe.setMode(M.LINES)):Xe.setMode(M.TRIANGLES);else if(D.isLine){let Me=O.linewidth;Me===void 0&&(Me=1),pe.setLineWidth(Me*ct()),D.isLineSegments?Xe.setMode(M.LINES):D.isLineLoop?Xe.setMode(M.LINE_LOOP):Xe.setMode(M.LINE_STRIP)}else D.isPoints?Xe.setMode(M.POINTS):D.isSprite&&Xe.setMode(M.TRIANGLES);if(D.isBatchedMesh)if(D._multiDrawInstances!==null)Jn("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Xe.renderMultiDrawInstances(D._multiDrawStarts,D._multiDrawCounts,D._multiDrawCount,D._multiDrawInstances);else if(Pe.get("WEBGL_multi_draw"))Xe.renderMultiDraw(D._multiDrawStarts,D._multiDrawCounts,D._multiDrawCount);else{const Me=D._multiDrawStarts,Je=D._multiDrawCounts,Ge=D._multiDrawCount,ht=se?E.get(se).bytesPerElement:1,qt=he.get(O).currentProgram.getUniforms();for(let mt=0;mt<Ge;mt++)qt.setValue(M,"_gl_DrawID",mt),Xe.render(Me[mt]/ht,Je[mt])}else if(D.isInstancedMesh)Xe.renderInstances(Fe,tt,D.count);else if(N.isInstancedBufferGeometry){const Me=N._maxInstanceCount!==void 0?N._maxInstanceCount:1/0,Je=Math.min(N.instanceCount,Me);Xe.renderInstances(Fe,tt,Je)}else Xe.render(Fe,tt)};function Ke(h,C,N){h.transparent===!0&&h.side===bt&&h.forceSinglePass===!1?(h.side=_t,h.needsUpdate=!0,En(h,C,N),h.side=rn,h.needsUpdate=!0,En(h,C,N),h.side=bt):En(h,C,N)}this.compile=function(h,C,N=null){N===null&&(N=h),c=Ee.get(N),c.init(C),A.push(c),N.traverseVisible(function(D){D.isLight&&D.layers.test(C.layers)&&(c.pushLight(D),D.castShadow&&c.pushShadow(D))}),h!==N&&h.traverseVisible(function(D){D.isLight&&D.layers.test(C.layers)&&(c.pushLight(D),D.castShadow&&c.pushShadow(D))}),c.setupLights();const O=new Set;return h.traverse(function(D){if(!(D.isMesh||D.isPoints||D.isLine||D.isSprite))return;const j=D.material;if(j)if(Array.isArray(j))for(let ae=0;ae<j.length;ae++){const ue=j[ae];Ke(ue,N,D),O.add(ue)}else Ke(j,N,D),O.add(j)}),c=A.pop(),O},this.compileAsync=function(h,C,N=null){const O=this.compile(h,C,N);return new Promise(D=>{function j(){if(O.forEach(function(ae){he.get(ae).currentProgram.isReady()&&O.delete(ae)}),O.size===0){D(h);return}setTimeout(j,10)}Pe.get("KHR_parallel_shader_compile")!==null?j():setTimeout(j,10)})};let ze=null;function Lt(h){ze&&ze(h)}function Tt(){yt.stop()}function xi(){yt.start()}const yt=new ha;yt.setAnimationLoop(Lt),typeof self<"u"&&yt.setContext(self),this.setAnimationLoop=function(h){ze=h,J.setAnimationLoop(h),h===null?yt.stop():yt.start()},J.addEventListener("sessionstart",Tt),J.addEventListener("sessionend",xi),this.render=function(h,C){if(C!==void 0&&C.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(y===!0)return;if(h.matrixWorldAutoUpdate===!0&&h.updateMatrixWorld(),C.parent===null&&C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),J.enabled===!0&&J.isPresenting===!0&&(J.cameraAutoUpdate===!0&&J.updateCamera(C),C=J.getCamera()),h.isScene===!0&&h.onBeforeRender(T,h,C,z),c=Ee.get(h,A.length),c.init(C),A.push(c),$.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse),Ye.setFromProjectionMatrix($,wi,C.reversedDepth),W=this.localClippingEnabled,He=te.init(this.clippingPlanes,W),d=G.get(h,L.length),d.init(),L.push(d),J.enabled===!0&&J.isPresenting===!0){const j=T.xr.getDepthSensingMesh();j!==null&&Nn(j,C,-1/0,T.sortObjects)}Nn(h,C,0,T.sortObjects),d.finish(),T.sortObjects===!0&&d.sort(ce,_e),Be=J.enabled===!1||J.isPresenting===!1||J.hasDepthSensing()===!1,Be&&ge.addToRenderList(d,h),this.info.render.frame++,He===!0&&te.beginShadows();const N=c.state.shadowsArray;me.render(N,h,C),He===!0&&te.endShadows(),this.info.autoReset===!0&&this.info.reset();const O=d.opaque,D=d.transmissive;if(c.setupLights(),C.isArrayCamera){const j=C.cameras;if(D.length>0)for(let ae=0,ue=j.length;ae<ue;ae++){const se=j[ae];Ri(O,D,h,se)}Be&&ge.render(h);for(let ae=0,ue=j.length;ae<ue;ae++){const se=j[ae];Ai(d,h,se,se.viewport)}}else D.length>0&&Ri(O,D,h,C),Be&&ge.render(h),Ai(d,h,C);z!==null&&I===0&&(Ie.updateMultisampleRenderTarget(z),Ie.updateRenderTargetMipmap(z)),h.isScene===!0&&h.onAfterRender(T,h,C),re.resetDefaultState(),v=-1,g=null,A.pop(),A.length>0?(c=A[A.length-1],He===!0&&te.setGlobalState(T.clippingPlanes,c.state.camera)):c=null,L.pop(),L.length>0?d=L[L.length-1]:d=null};function Nn(h,C,N,O){if(h.visible===!1)return;if(h.layers.test(C.layers)){if(h.isGroup)N=h.renderOrder;else if(h.isLOD)h.autoUpdate===!0&&h.update(C);else if(h.isLight)c.pushLight(h),h.castShadow&&c.pushShadow(h);else if(h.isSprite){if(!h.frustumCulled||Ye.intersectsSprite(h)){O&&Le.setFromMatrixPosition(h.matrixWorld).applyMatrix4($);const ae=U.update(h),ue=h.material;ue.visible&&d.push(h,ae,ue,N,Le.z,null)}}else if((h.isMesh||h.isLine||h.isPoints)&&(!h.frustumCulled||Ye.intersectsObject(h))){const ae=U.update(h),ue=h.material;if(O&&(h.boundingSphere!==void 0?(h.boundingSphere===null&&h.computeBoundingSphere(),Le.copy(h.boundingSphere.center)):(ae.boundingSphere===null&&ae.computeBoundingSphere(),Le.copy(ae.boundingSphere.center)),Le.applyMatrix4(h.matrixWorld).applyMatrix4($)),Array.isArray(ue)){const se=ae.groups;for(let xe=0,Ce=se.length;xe<Ce;xe++){const Te=se[xe],Fe=ue[Te.materialIndex];Fe&&Fe.visible&&d.push(h,ae,Fe,N,Le.z,Te)}}else ue.visible&&d.push(h,ae,ue,N,Le.z,null)}}const j=h.children;for(let ae=0,ue=j.length;ae<ue;ae++)Nn(j[ae],C,N,O)}function Ai(h,C,N,O){const D=h.opaque,j=h.transmissive,ae=h.transparent;c.setupLightsView(N),He===!0&&te.setGlobalState(T.clippingPlanes,N),O&&pe.viewport(P.copy(O)),D.length>0&&vn(D,C,N),j.length>0&&vn(j,C,N),ae.length>0&&vn(ae,C,N),pe.buffers.depth.setTest(!0),pe.buffers.depth.setMask(!0),pe.buffers.color.setMask(!0),pe.setPolygonOffset(!1)}function Ri(h,C,N,O){if((N.isScene===!0?N.overrideMaterial:null)!==null)return;c.state.transmissionRenderTarget[O.id]===void 0&&(c.state.transmissionRenderTarget[O.id]=new nn(1,1,{generateMipmaps:!0,type:Pe.has("EXT_color_buffer_half_float")||Pe.has("EXT_color_buffer_float")?Dn:Kt,minFilter:Vt,samples:4,stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:nt.workingColorSpace}));const j=c.state.transmissionRenderTarget[O.id],ae=O.viewport||P;j.setSize(ae.z*T.transmissionResolutionScale,ae.w*T.transmissionResolutionScale);const ue=T.getRenderTarget(),se=T.getActiveCubeFace(),xe=T.getActiveMipmapLevel();T.setRenderTarget(j),T.getClearColor(F),K=T.getClearAlpha(),K<1&&T.setClearColor(16777215,.5),T.clear(),Be&&ge.render(N);const Ce=T.toneMapping;T.toneMapping=It;const Te=O.viewport;if(O.viewport!==void 0&&(O.viewport=void 0),c.setupLightsView(O),He===!0&&te.setGlobalState(T.clippingPlanes,O),vn(h,N,O),Ie.updateMultisampleRenderTarget(j),Ie.updateRenderTargetMipmap(j),Pe.has("WEBGL_multisampled_render_to_texture")===!1){let Fe=!1;for(let We=0,tt=C.length;We<tt;We++){const qe=C[We],Xe=qe.object,Me=qe.geometry,Je=qe.material,Ge=qe.group;if(Je.side===bt&&Xe.layers.test(O.layers)){const ht=Je.side;Je.side=_t,Je.needsUpdate=!0,bi(Xe,N,O,Me,Je,Ge),Je.side=ht,Je.needsUpdate=!0,Fe=!0}}Fe===!0&&(Ie.updateMultisampleRenderTarget(j),Ie.updateRenderTargetMipmap(j))}T.setRenderTarget(ue,se,xe),T.setClearColor(F,K),Te!==void 0&&(O.viewport=Te),T.toneMapping=Ce}function vn(h,C,N){const O=C.isScene===!0?C.overrideMaterial:null;for(let D=0,j=h.length;D<j;D++){const ae=h[D],ue=ae.object,se=ae.geometry,xe=ae.group;let Ce=ae.material;Ce.allowOverride===!0&&O!==null&&(Ce=O),ue.layers.test(N.layers)&&bi(ue,C,N,se,Ce,xe)}}function bi(h,C,N,O,D,j){h.onBeforeRender(T,C,N,O,D,j),h.modelViewMatrix.multiplyMatrices(N.matrixWorldInverse,h.matrixWorld),h.normalMatrix.getNormalMatrix(h.modelViewMatrix),D.onBeforeRender(T,C,N,O,h,j),D.transparent===!0&&D.side===bt&&D.forceSinglePass===!1?(D.side=_t,D.needsUpdate=!0,T.renderBufferDirect(N,C,O,D,h,j),D.side=rn,D.needsUpdate=!0,T.renderBufferDirect(N,C,O,D,h,j),D.side=bt):T.renderBufferDirect(N,C,O,D,h,j),h.onAfterRender(T,C,N,O,D,j)}function En(h,C,N){C.isScene!==!0&&(C=Se);const O=he.get(h),D=c.state.lights,j=c.state.shadowsArray,ae=D.state.version,ue=k.getParameters(h,D.state,j,C,N),se=k.getProgramCacheKey(ue);let xe=O.programs;O.environment=h.isMeshStandardMaterial?C.environment:null,O.fog=C.fog,O.envMap=(h.isMeshStandardMaterial?it:st).get(h.envMap||O.environment),O.envMapRotation=O.environment!==null&&h.envMap===null?C.environmentRotation:h.envMapRotation,xe===void 0&&(h.addEventListener("dispose",Y),xe=new Map,O.programs=xe);let Ce=xe.get(se);if(Ce!==void 0){if(O.currentProgram===Ce&&O.lightsStateVersion===ae)return Li(h,ue),Ce}else ue.uniforms=k.getUniforms(h),h.onBeforeCompile(ue,T),Ce=k.acquireProgram(ue,se),xe.set(se,Ce),O.uniforms=ue.uniforms;const Te=O.uniforms;return(!h.isShaderMaterial&&!h.isRawShaderMaterial||h.clipping===!0)&&(Te.clippingPlanes=te.uniform),Li(h,ue),O.needsLights=xa(h),O.lightsStateVersion=ae,O.needsLights&&(Te.ambientLightColor.value=D.state.ambient,Te.lightProbe.value=D.state.probe,Te.directionalLights.value=D.state.directional,Te.directionalLightShadows.value=D.state.directionalShadow,Te.spotLights.value=D.state.spot,Te.spotLightShadows.value=D.state.spotShadow,Te.rectAreaLights.value=D.state.rectArea,Te.ltc_1.value=D.state.rectAreaLTC1,Te.ltc_2.value=D.state.rectAreaLTC2,Te.pointLights.value=D.state.point,Te.pointLightShadows.value=D.state.pointShadow,Te.hemisphereLights.value=D.state.hemi,Te.directionalShadowMap.value=D.state.directionalShadowMap,Te.directionalShadowMatrix.value=D.state.directionalShadowMatrix,Te.spotShadowMap.value=D.state.spotShadowMap,Te.spotLightMatrix.value=D.state.spotLightMatrix,Te.spotLightMap.value=D.state.spotLightMap,Te.pointShadowMap.value=D.state.pointShadowMap,Te.pointShadowMatrix.value=D.state.pointShadowMatrix),O.currentProgram=Ce,O.uniformsList=null,Ce}function Ci(h){if(h.uniformsList===null){const C=h.currentProgram.getUniforms();h.uniformsList=Rn.seqWithValue(C.seq,h.uniforms)}return h.uniformsList}function Li(h,C){const N=he.get(h);N.outputColorSpace=C.outputColorSpace,N.batching=C.batching,N.batchingColor=C.batchingColor,N.instancing=C.instancing,N.instancingColor=C.instancingColor,N.instancingMorph=C.instancingMorph,N.skinning=C.skinning,N.morphTargets=C.morphTargets,N.morphNormals=C.morphNormals,N.morphColors=C.morphColors,N.morphTargetsCount=C.morphTargetsCount,N.numClippingPlanes=C.numClippingPlanes,N.numIntersection=C.numClipIntersection,N.vertexAlphas=C.vertexAlphas,N.vertexTangents=C.vertexTangents,N.toneMapping=C.toneMapping}function Ta(h,C,N,O,D){C.isScene!==!0&&(C=Se),Ie.resetTextureUnits();const j=C.fog,ae=O.isMeshStandardMaterial?C.environment:null,ue=z===null?T.outputColorSpace:z.isXRRenderTarget===!0?z.texture.colorSpace:gt,se=(O.isMeshStandardMaterial?it:st).get(O.envMap||ae),xe=O.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,Ce=!!N.attributes.tangent&&(!!O.normalMap||O.anisotropy>0),Te=!!N.morphAttributes.position,Fe=!!N.morphAttributes.normal,We=!!N.morphAttributes.color;let tt=It;O.toneMapped&&(z===null||z.isXRRenderTarget===!0)&&(tt=T.toneMapping);const qe=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,Xe=qe!==void 0?qe.length:0,Me=he.get(O),Je=c.state.lights;if(He===!0&&(W===!0||h!==g)){const ft=h===g&&O.id===v;te.setState(O,h,ft)}let Ge=!1;O.version===Me.__version?(Me.needsLights&&Me.lightsStateVersion!==Je.state.version||Me.outputColorSpace!==ue||D.isBatchedMesh&&Me.batching===!1||!D.isBatchedMesh&&Me.batching===!0||D.isBatchedMesh&&Me.batchingColor===!0&&D.colorTexture===null||D.isBatchedMesh&&Me.batchingColor===!1&&D.colorTexture!==null||D.isInstancedMesh&&Me.instancing===!1||!D.isInstancedMesh&&Me.instancing===!0||D.isSkinnedMesh&&Me.skinning===!1||!D.isSkinnedMesh&&Me.skinning===!0||D.isInstancedMesh&&Me.instancingColor===!0&&D.instanceColor===null||D.isInstancedMesh&&Me.instancingColor===!1&&D.instanceColor!==null||D.isInstancedMesh&&Me.instancingMorph===!0&&D.morphTexture===null||D.isInstancedMesh&&Me.instancingMorph===!1&&D.morphTexture!==null||Me.envMap!==se||O.fog===!0&&Me.fog!==j||Me.numClippingPlanes!==void 0&&(Me.numClippingPlanes!==te.numPlanes||Me.numIntersection!==te.numIntersection)||Me.vertexAlphas!==xe||Me.vertexTangents!==Ce||Me.morphTargets!==Te||Me.morphNormals!==Fe||Me.morphColors!==We||Me.toneMapping!==tt||Me.morphTargetsCount!==Xe)&&(Ge=!0):(Ge=!0,Me.__version=O.version);let ht=Me.currentProgram;Ge===!0&&(ht=En(O,C,D));let qt=!1,mt=!1,sn=!1;const et=ht.getUniforms(),vt=Me.uniforms;if(pe.useProgram(ht.program)&&(qt=!0,mt=!0,sn=!0),O.id!==v&&(v=O.id,mt=!0),qt||g!==h){pe.buffers.depth.getReversed()&&h.reversedDepth!==!0&&(h._reversedDepth=!0,h.updateProjectionMatrix()),et.setValue(M,"projectionMatrix",h.projectionMatrix),et.setValue(M,"viewMatrix",h.matrixWorldInverse);const ut=et.map.cameraPosition;ut!==void 0&&ut.setValue(M,fe.setFromMatrixPosition(h.matrixWorld)),be.logarithmicDepthBuffer&&et.setValue(M,"logDepthBufFC",2/(Math.log(h.far+1)/Math.LN2)),(O.isMeshPhongMaterial||O.isMeshToonMaterial||O.isMeshLambertMaterial||O.isMeshBasicMaterial||O.isMeshStandardMaterial||O.isShaderMaterial)&&et.setValue(M,"isOrthographic",h.isOrthographicCamera===!0),g!==h&&(g=h,mt=!0,sn=!0)}if(D.isSkinnedMesh){et.setOptional(M,D,"bindMatrix"),et.setOptional(M,D,"bindMatrixInverse");const ft=D.skeleton;ft&&(ft.boneTexture===null&&ft.computeBoneTexture(),et.setValue(M,"boneTexture",ft.boneTexture,Ie))}D.isBatchedMesh&&(et.setOptional(M,D,"batchingTexture"),et.setValue(M,"batchingTexture",D._matricesTexture,Ie),et.setOptional(M,D,"batchingIdTexture"),et.setValue(M,"batchingIdTexture",D._indirectTexture,Ie),et.setOptional(M,D,"batchingColorTexture"),D._colorsTexture!==null&&et.setValue(M,"batchingColorTexture",D._colorsTexture,Ie));const Et=N.morphAttributes;if((Et.position!==void 0||Et.normal!==void 0||Et.color!==void 0)&&Q.update(D,N,ht),(mt||Me.receiveShadow!==D.receiveShadow)&&(Me.receiveShadow=D.receiveShadow,et.setValue(M,"receiveShadow",D.receiveShadow)),O.isMeshGouraudMaterial&&O.envMap!==null&&(vt.envMap.value=se,vt.flipEnvMap.value=se.isCubeTexture&&se.isRenderTargetTexture===!1?-1:1),O.isMeshStandardMaterial&&O.envMap===null&&C.environment!==null&&(vt.envMapIntensity.value=C.environmentIntensity),mt&&(et.setValue(M,"toneMappingExposure",T.toneMappingExposure),Me.needsLights&&Ma(vt,sn),j&&O.fog===!0&&q.refreshFogUniforms(vt,j),q.refreshMaterialUniforms(vt,O,H,ee,c.state.transmissionRenderTarget[h.id]),Rn.upload(M,Ci(Me),vt,Ie)),O.isShaderMaterial&&O.uniformsNeedUpdate===!0&&(Rn.upload(M,Ci(Me),vt,Ie),O.uniformsNeedUpdate=!1),O.isSpriteMaterial&&et.setValue(M,"center",D.center),et.setValue(M,"modelViewMatrix",D.modelViewMatrix),et.setValue(M,"normalMatrix",D.normalMatrix),et.setValue(M,"modelMatrix",D.matrixWorld),O.isShaderMaterial||O.isRawShaderMaterial){const ft=O.uniformsGroups;for(let ut=0,On=ft.length;ut<On;ut++){const Nt=ft[ut];Ue.update(Nt,ht),Ue.bind(Nt,ht)}}return ht}function Ma(h,C){h.ambientLightColor.needsUpdate=C,h.lightProbe.needsUpdate=C,h.directionalLights.needsUpdate=C,h.directionalLightShadows.needsUpdate=C,h.pointLights.needsUpdate=C,h.pointLightShadows.needsUpdate=C,h.spotLights.needsUpdate=C,h.spotLightShadows.needsUpdate=C,h.rectAreaLights.needsUpdate=C,h.hemisphereLights.needsUpdate=C}function xa(h){return h.isMeshLambertMaterial||h.isMeshToonMaterial||h.isMeshPhongMaterial||h.isMeshStandardMaterial||h.isShadowMaterial||h.isShaderMaterial&&h.lights===!0}this.getActiveCubeFace=function(){return b},this.getActiveMipmapLevel=function(){return I},this.getRenderTarget=function(){return z},this.setRenderTargetTextures=function(h,C,N){const O=he.get(h);O.__autoAllocateDepthBuffer=h.resolveDepthBuffer===!1,O.__autoAllocateDepthBuffer===!1&&(O.__useRenderToTexture=!1),he.get(h.texture).__webglTexture=C,he.get(h.depthTexture).__webglTexture=O.__autoAllocateDepthBuffer?void 0:N,O.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(h,C){const N=he.get(h);N.__webglFramebuffer=C,N.__useDefaultFramebuffer=C===void 0};const Aa=M.createFramebuffer();this.setRenderTarget=function(h,C=0,N=0){z=h,b=C,I=N;let O=!0,D=null,j=!1,ae=!1;if(h){const se=he.get(h);if(se.__useDefaultFramebuffer!==void 0)pe.bindFramebuffer(M.FRAMEBUFFER,null),O=!1;else if(se.__webglFramebuffer===void 0)Ie.setupRenderTarget(h);else if(se.__hasExternalTextures)Ie.rebindTextures(h,he.get(h.texture).__webglTexture,he.get(h.depthTexture).__webglTexture);else if(h.depthBuffer){const Te=h.depthTexture;if(se.__boundDepthTexture!==Te){if(Te!==null&&he.has(Te)&&(h.width!==Te.image.width||h.height!==Te.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Ie.setupDepthRenderbuffer(h)}}const xe=h.texture;(xe.isData3DTexture||xe.isDataArrayTexture||xe.isCompressedArrayTexture)&&(ae=!0);const Ce=he.get(h).__webglFramebuffer;h.isWebGLCubeRenderTarget?(Array.isArray(Ce[C])?D=Ce[C][N]:D=Ce[C],j=!0):h.samples>0&&Ie.useMultisampledRTT(h)===!1?D=he.get(h).__webglMultisampledFramebuffer:Array.isArray(Ce)?D=Ce[N]:D=Ce,P.copy(h.viewport),B.copy(h.scissor),X=h.scissorTest}else P.copy(Re).multiplyScalar(H).floor(),B.copy(De).multiplyScalar(H).floor(),X=Ze;if(N!==0&&(D=Aa),pe.bindFramebuffer(M.FRAMEBUFFER,D)&&O&&pe.drawBuffers(h,D),pe.viewport(P),pe.scissor(B),pe.setScissorTest(X),j){const se=he.get(h.texture);M.framebufferTexture2D(M.FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.TEXTURE_CUBE_MAP_POSITIVE_X+C,se.__webglTexture,N)}else if(ae){const se=C;for(let xe=0;xe<h.textures.length;xe++){const Ce=he.get(h.textures[xe]);M.framebufferTextureLayer(M.FRAMEBUFFER,M.COLOR_ATTACHMENT0+xe,Ce.__webglTexture,N,se)}}else if(h!==null&&N!==0){const se=he.get(h.texture);M.framebufferTexture2D(M.FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.TEXTURE_2D,se.__webglTexture,N)}v=-1},this.readRenderTargetPixels=function(h,C,N,O,D,j,ae,ue=0){if(!(h&&h.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let se=he.get(h).__webglFramebuffer;if(h.isWebGLCubeRenderTarget&&ae!==void 0&&(se=se[ae]),se){pe.bindFramebuffer(M.FRAMEBUFFER,se);try{const xe=h.textures[ue],Ce=xe.format,Te=xe.type;if(!be.textureFormatReadable(Ce)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!be.textureTypeReadable(Te)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}C>=0&&C<=h.width-O&&N>=0&&N<=h.height-D&&(h.textures.length>1&&M.readBuffer(M.COLOR_ATTACHMENT0+ue),M.readPixels(C,N,O,D,ve.convert(Ce),ve.convert(Te),j))}finally{const xe=z!==null?he.get(z).__webglFramebuffer:null;pe.bindFramebuffer(M.FRAMEBUFFER,xe)}}},this.readRenderTargetPixelsAsync=async function(h,C,N,O,D,j,ae,ue=0){if(!(h&&h.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let se=he.get(h).__webglFramebuffer;if(h.isWebGLCubeRenderTarget&&ae!==void 0&&(se=se[ae]),se)if(C>=0&&C<=h.width-O&&N>=0&&N<=h.height-D){pe.bindFramebuffer(M.FRAMEBUFFER,se);const xe=h.textures[ue],Ce=xe.format,Te=xe.type;if(!be.textureFormatReadable(Ce))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!be.textureTypeReadable(Te))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Fe=M.createBuffer();M.bindBuffer(M.PIXEL_PACK_BUFFER,Fe),M.bufferData(M.PIXEL_PACK_BUFFER,j.byteLength,M.STREAM_READ),h.textures.length>1&&M.readBuffer(M.COLOR_ATTACHMENT0+ue),M.readPixels(C,N,O,D,ve.convert(Ce),ve.convert(Te),0);const We=z!==null?he.get(z).__webglFramebuffer:null;pe.bindFramebuffer(M.FRAMEBUFFER,We);const tt=M.fenceSync(M.SYNC_GPU_COMMANDS_COMPLETE,0);return M.flush(),await wa(M,tt,4),M.bindBuffer(M.PIXEL_PACK_BUFFER,Fe),M.getBufferSubData(M.PIXEL_PACK_BUFFER,0,j),M.deleteBuffer(Fe),M.deleteSync(tt),j}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(h,C=null,N=0){const O=Math.pow(2,-N),D=Math.floor(h.image.width*O),j=Math.floor(h.image.height*O),ae=C!==null?C.x:0,ue=C!==null?C.y:0;Ie.setTexture2D(h,0),M.copyTexSubImage2D(M.TEXTURE_2D,N,0,0,ae,ue,D,j),pe.unbindTexture()};const Ra=M.createFramebuffer(),ba=M.createFramebuffer();this.copyTextureToTexture=function(h,C,N=null,O=null,D=0,j=null){j===null&&(D!==0?(Jn("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),j=D,D=0):j=0);let ae,ue,se,xe,Ce,Te,Fe,We,tt;const qe=h.isCompressedTexture?h.mipmaps[j]:h.image;if(N!==null)ae=N.max.x-N.min.x,ue=N.max.y-N.min.y,se=N.isBox3?N.max.z-N.min.z:1,xe=N.min.x,Ce=N.min.y,Te=N.isBox3?N.min.z:0;else{const Et=Math.pow(2,-D);ae=Math.floor(qe.width*Et),ue=Math.floor(qe.height*Et),h.isDataArrayTexture?se=qe.depth:h.isData3DTexture?se=Math.floor(qe.depth*Et):se=1,xe=0,Ce=0,Te=0}O!==null?(Fe=O.x,We=O.y,tt=O.z):(Fe=0,We=0,tt=0);const Xe=ve.convert(C.format),Me=ve.convert(C.type);let Je;C.isData3DTexture?(Ie.setTexture3D(C,0),Je=M.TEXTURE_3D):C.isDataArrayTexture||C.isCompressedArrayTexture?(Ie.setTexture2DArray(C,0),Je=M.TEXTURE_2D_ARRAY):(Ie.setTexture2D(C,0),Je=M.TEXTURE_2D),M.pixelStorei(M.UNPACK_FLIP_Y_WEBGL,C.flipY),M.pixelStorei(M.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),M.pixelStorei(M.UNPACK_ALIGNMENT,C.unpackAlignment);const Ge=M.getParameter(M.UNPACK_ROW_LENGTH),ht=M.getParameter(M.UNPACK_IMAGE_HEIGHT),qt=M.getParameter(M.UNPACK_SKIP_PIXELS),mt=M.getParameter(M.UNPACK_SKIP_ROWS),sn=M.getParameter(M.UNPACK_SKIP_IMAGES);M.pixelStorei(M.UNPACK_ROW_LENGTH,qe.width),M.pixelStorei(M.UNPACK_IMAGE_HEIGHT,qe.height),M.pixelStorei(M.UNPACK_SKIP_PIXELS,xe),M.pixelStorei(M.UNPACK_SKIP_ROWS,Ce),M.pixelStorei(M.UNPACK_SKIP_IMAGES,Te);const et=h.isDataArrayTexture||h.isData3DTexture,vt=C.isDataArrayTexture||C.isData3DTexture;if(h.isDepthTexture){const Et=he.get(h),ft=he.get(C),ut=he.get(Et.__renderTarget),On=he.get(ft.__renderTarget);pe.bindFramebuffer(M.READ_FRAMEBUFFER,ut.__webglFramebuffer),pe.bindFramebuffer(M.DRAW_FRAMEBUFFER,On.__webglFramebuffer);for(let Nt=0;Nt<se;Nt++)et&&(M.framebufferTextureLayer(M.READ_FRAMEBUFFER,M.COLOR_ATTACHMENT0,he.get(h).__webglTexture,D,Te+Nt),M.framebufferTextureLayer(M.DRAW_FRAMEBUFFER,M.COLOR_ATTACHMENT0,he.get(C).__webglTexture,j,tt+Nt)),M.blitFramebuffer(xe,Ce,ae,ue,Fe,We,ae,ue,M.DEPTH_BUFFER_BIT,M.NEAREST);pe.bindFramebuffer(M.READ_FRAMEBUFFER,null),pe.bindFramebuffer(M.DRAW_FRAMEBUFFER,null)}else if(D!==0||h.isRenderTargetTexture||he.has(h)){const Et=he.get(h),ft=he.get(C);pe.bindFramebuffer(M.READ_FRAMEBUFFER,Ra),pe.bindFramebuffer(M.DRAW_FRAMEBUFFER,ba);for(let ut=0;ut<se;ut++)et?M.framebufferTextureLayer(M.READ_FRAMEBUFFER,M.COLOR_ATTACHMENT0,Et.__webglTexture,D,Te+ut):M.framebufferTexture2D(M.READ_FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.TEXTURE_2D,Et.__webglTexture,D),vt?M.framebufferTextureLayer(M.DRAW_FRAMEBUFFER,M.COLOR_ATTACHMENT0,ft.__webglTexture,j,tt+ut):M.framebufferTexture2D(M.DRAW_FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.TEXTURE_2D,ft.__webglTexture,j),D!==0?M.blitFramebuffer(xe,Ce,ae,ue,Fe,We,ae,ue,M.COLOR_BUFFER_BIT,M.NEAREST):vt?M.copyTexSubImage3D(Je,j,Fe,We,tt+ut,xe,Ce,ae,ue):M.copyTexSubImage2D(Je,j,Fe,We,xe,Ce,ae,ue);pe.bindFramebuffer(M.READ_FRAMEBUFFER,null),pe.bindFramebuffer(M.DRAW_FRAMEBUFFER,null)}else vt?h.isDataTexture||h.isData3DTexture?M.texSubImage3D(Je,j,Fe,We,tt,ae,ue,se,Xe,Me,qe.data):C.isCompressedArrayTexture?M.compressedTexSubImage3D(Je,j,Fe,We,tt,ae,ue,se,Xe,qe.data):M.texSubImage3D(Je,j,Fe,We,tt,ae,ue,se,Xe,Me,qe):h.isDataTexture?M.texSubImage2D(M.TEXTURE_2D,j,Fe,We,ae,ue,Xe,Me,qe.data):h.isCompressedTexture?M.compressedTexSubImage2D(M.TEXTURE_2D,j,Fe,We,qe.width,qe.height,Xe,qe.data):M.texSubImage2D(M.TEXTURE_2D,j,Fe,We,ae,ue,Xe,Me,qe);M.pixelStorei(M.UNPACK_ROW_LENGTH,Ge),M.pixelStorei(M.UNPACK_IMAGE_HEIGHT,ht),M.pixelStorei(M.UNPACK_SKIP_PIXELS,qt),M.pixelStorei(M.UNPACK_SKIP_ROWS,mt),M.pixelStorei(M.UNPACK_SKIP_IMAGES,sn),j===0&&C.generateMipmaps&&M.generateMipmap(Je),pe.unbindTexture()},this.initRenderTarget=function(h){he.get(h).__webglFramebuffer===void 0&&Ie.setupRenderTarget(h)},this.initTexture=function(h){h.isCubeTexture?Ie.setTextureCube(h,0):h.isData3DTexture?Ie.setTexture3D(h,0):h.isDataArrayTexture||h.isCompressedArrayTexture?Ie.setTexture2DArray(h,0):Ie.setTexture2D(h,0),pe.unbindTexture()},this.resetState=function(){b=0,I=0,z=null,pe.reset(),re.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return wi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(n){this._outputColorSpace=n;const t=this.getContext();t.drawingBufferColorSpace=nt._getDrawingBufferColorSpace(n),t.unpackColorSpace=nt._getUnpackColorSpace()}}function Fr(e,n){if(n===ko)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),e;if(n===fi||n===sa){let t=e.getIndex();if(t===null){const o=[],s=e.getAttribute("position");if(s!==void 0){for(let l=0;l<s.count;l++)o.push(l);e.setIndex(o),t=e.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),e}const i=t.count-2,r=[];if(n===fi)for(let o=1;o<=i;o++)r.push(t.getX(0)),r.push(t.getX(o)),r.push(t.getX(o+1));else for(let o=0;o<i;o++)o%2===0?(r.push(t.getX(o)),r.push(t.getX(o+1)),r.push(t.getX(o+2))):(r.push(t.getX(o+2)),r.push(t.getX(o+1)),r.push(t.getX(o)));r.length/3!==i&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");const a=e.clone();return a.setIndex(r),a.clearGroups(),a}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",n),e}class Zu extends zo{constructor(n){super(n),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new td(t)}),this.register(function(t){return new nd(t)}),this.register(function(t){return new ud(t)}),this.register(function(t){return new dd(t)}),this.register(function(t){return new pd(t)}),this.register(function(t){return new rd(t)}),this.register(function(t){return new ad(t)}),this.register(function(t){return new od(t)}),this.register(function(t){return new sd(t)}),this.register(function(t){return new ed(t)}),this.register(function(t){return new cd(t)}),this.register(function(t){return new id(t)}),this.register(function(t){return new fd(t)}),this.register(function(t){return new ld(t)}),this.register(function(t){return new Qu(t)}),this.register(function(t){return new hd(t)}),this.register(function(t){return new md(t)})}load(n,t,i,r){const a=this;let o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){const u=hn.extractUrlBase(n);o=hn.resolveURL(u,this.path)}else o=hn.extractUrlBase(n);this.manager.itemStart(n);const s=function(u){r?r(u):console.error(u),a.manager.itemError(n),a.manager.itemEnd(n)},l=new ca(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(n,function(u){try{a.parse(u,o,function(_){t(_),a.manager.itemEnd(n)},s)}catch(_){s(_)}},i,s)}setDRACOLoader(n){return this.dracoLoader=n,this}setKTX2Loader(n){return this.ktx2Loader=n,this}setMeshoptDecoder(n){return this.meshoptDecoder=n,this}register(n){return this.pluginCallbacks.indexOf(n)===-1&&this.pluginCallbacks.push(n),this}unregister(n){return this.pluginCallbacks.indexOf(n)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(n),1),this}parse(n,t,i,r){let a;const o={},s={},l=new TextDecoder;if(typeof n=="string")a=JSON.parse(n);else if(n instanceof ArrayBuffer)if(l.decode(new Uint8Array(n,0,4))===Ea){try{o[Oe.KHR_BINARY_GLTF]=new _d(n)}catch(p){r&&r(p);return}a=JSON.parse(o[Oe.KHR_BINARY_GLTF].content)}else a=JSON.parse(l.decode(n));else a=n;if(a.asset===void 0||a.asset.version[0]<2){r&&r(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}const u=new wd(a,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});u.fileLoader.setRequestHeader(this.requestHeader);for(let _=0;_<this.pluginCallbacks.length;_++){const p=this.pluginCallbacks[_](u);p.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),s[p.name]=p,o[p.name]=!0}if(a.extensionsUsed)for(let _=0;_<a.extensionsUsed.length;++_){const p=a.extensionsUsed[_],m=a.extensionsRequired||[];switch(p){case Oe.KHR_MATERIALS_UNLIT:o[p]=new Ju;break;case Oe.KHR_DRACO_MESH_COMPRESSION:o[p]=new gd(a,this.dracoLoader);break;case Oe.KHR_TEXTURE_TRANSFORM:o[p]=new vd;break;case Oe.KHR_MESH_QUANTIZATION:o[p]=new Ed;break;default:m.indexOf(p)>=0&&s[p]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+p+'".')}}u.setExtensions(o),u.setPlugins(s),u.parse(i,r)}parseAsync(n,t){const i=this;return new Promise(function(r,a){i.parse(n,t,r,a)})}}function ju(){let e={};return{get:function(n){return e[n]},add:function(n,t){e[n]=t},remove:function(n){delete e[n]},removeAll:function(){e={}}}}const Oe={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class Qu{constructor(n){this.parser=n,this.name=Oe.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){const n=this.parser,t=this.parser.json.nodes||[];for(let i=0,r=t.length;i<r;i++){const a=t[i];a.extensions&&a.extensions[this.name]&&a.extensions[this.name].light!==void 0&&n._addNodeRef(this.cache,a.extensions[this.name].light)}}_loadLight(n){const t=this.parser,i="light:"+n;let r=t.cache.get(i);if(r)return r;const a=t.json,l=((a.extensions&&a.extensions[this.name]||{}).lights||[])[n];let u;const _=new ke(16777215);l.color!==void 0&&_.setRGB(l.color[0],l.color[1],l.color[2],gt);const p=l.range!==void 0?l.range:0;switch(l.type){case"directional":u=new la(_),u.target.position.set(0,0,-1),u.add(u.target);break;case"point":u=new Si(_),u.distance=p;break;case"spot":u=new Wo(_),u.distance=p,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,u.angle=l.spot.outerConeAngle,u.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,u.target.position.set(0,0,-1),u.add(u.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return u.position.set(0,0,0),At(u,l),l.intensity!==void 0&&(u.intensity=l.intensity),u.name=t.createUniqueName(l.name||"light_"+n),r=Promise.resolve(u),t.cache.add(i,r),r}getDependency(n,t){if(n==="light")return this._loadLight(t)}createNodeAttachment(n){const t=this,i=this.parser,a=i.json.nodes[n],s=(a.extensions&&a.extensions[this.name]||{}).light;return s===void 0?null:this._loadLight(s).then(function(l){return i._getNodeRef(t.cache,s,l)})}}class Ju{constructor(){this.name=Oe.KHR_MATERIALS_UNLIT}getMaterialType(){return Qt}extendParams(n,t,i){const r=[];n.color=new ke(1,1,1),n.opacity=1;const a=t.pbrMetallicRoughness;if(a){if(Array.isArray(a.baseColorFactor)){const o=a.baseColorFactor;n.color.setRGB(o[0],o[1],o[2],gt),n.opacity=o[3]}a.baseColorTexture!==void 0&&r.push(i.assignTexture(n,"map",a.baseColorTexture,tn))}return Promise.all(r)}}class ed{constructor(n){this.parser=n,this.name=Oe.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(n,t){const r=this.parser.json.materials[n];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const a=r.extensions[this.name].emissiveStrength;return a!==void 0&&(t.emissiveIntensity=a),Promise.resolve()}}class td{constructor(n){this.parser=n,this.name=Oe.KHR_MATERIALS_CLEARCOAT}getMaterialType(n){const i=this.parser.json.materials[n];return!i.extensions||!i.extensions[this.name]?null:Ct}extendMaterialParams(n,t){const i=this.parser,r=i.json.materials[n];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const a=[],o=r.extensions[this.name];if(o.clearcoatFactor!==void 0&&(t.clearcoat=o.clearcoatFactor),o.clearcoatTexture!==void 0&&a.push(i.assignTexture(t,"clearcoatMap",o.clearcoatTexture)),o.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=o.clearcoatRoughnessFactor),o.clearcoatRoughnessTexture!==void 0&&a.push(i.assignTexture(t,"clearcoatRoughnessMap",o.clearcoatRoughnessTexture)),o.clearcoatNormalTexture!==void 0&&(a.push(i.assignTexture(t,"clearcoatNormalMap",o.clearcoatNormalTexture)),o.clearcoatNormalTexture.scale!==void 0)){const s=o.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new lt(s,s)}return Promise.all(a)}}class nd{constructor(n){this.parser=n,this.name=Oe.KHR_MATERIALS_DISPERSION}getMaterialType(n){const i=this.parser.json.materials[n];return!i.extensions||!i.extensions[this.name]?null:Ct}extendMaterialParams(n,t){const r=this.parser.json.materials[n];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const a=r.extensions[this.name];return t.dispersion=a.dispersion!==void 0?a.dispersion:0,Promise.resolve()}}class id{constructor(n){this.parser=n,this.name=Oe.KHR_MATERIALS_IRIDESCENCE}getMaterialType(n){const i=this.parser.json.materials[n];return!i.extensions||!i.extensions[this.name]?null:Ct}extendMaterialParams(n,t){const i=this.parser,r=i.json.materials[n];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const a=[],o=r.extensions[this.name];return o.iridescenceFactor!==void 0&&(t.iridescence=o.iridescenceFactor),o.iridescenceTexture!==void 0&&a.push(i.assignTexture(t,"iridescenceMap",o.iridescenceTexture)),o.iridescenceIor!==void 0&&(t.iridescenceIOR=o.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),o.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=o.iridescenceThicknessMinimum),o.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=o.iridescenceThicknessMaximum),o.iridescenceThicknessTexture!==void 0&&a.push(i.assignTexture(t,"iridescenceThicknessMap",o.iridescenceThicknessTexture)),Promise.all(a)}}class rd{constructor(n){this.parser=n,this.name=Oe.KHR_MATERIALS_SHEEN}getMaterialType(n){const i=this.parser.json.materials[n];return!i.extensions||!i.extensions[this.name]?null:Ct}extendMaterialParams(n,t){const i=this.parser,r=i.json.materials[n];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const a=[];t.sheenColor=new ke(0,0,0),t.sheenRoughness=0,t.sheen=1;const o=r.extensions[this.name];if(o.sheenColorFactor!==void 0){const s=o.sheenColorFactor;t.sheenColor.setRGB(s[0],s[1],s[2],gt)}return o.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=o.sheenRoughnessFactor),o.sheenColorTexture!==void 0&&a.push(i.assignTexture(t,"sheenColorMap",o.sheenColorTexture,tn)),o.sheenRoughnessTexture!==void 0&&a.push(i.assignTexture(t,"sheenRoughnessMap",o.sheenRoughnessTexture)),Promise.all(a)}}class ad{constructor(n){this.parser=n,this.name=Oe.KHR_MATERIALS_TRANSMISSION}getMaterialType(n){const i=this.parser.json.materials[n];return!i.extensions||!i.extensions[this.name]?null:Ct}extendMaterialParams(n,t){const i=this.parser,r=i.json.materials[n];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const a=[],o=r.extensions[this.name];return o.transmissionFactor!==void 0&&(t.transmission=o.transmissionFactor),o.transmissionTexture!==void 0&&a.push(i.assignTexture(t,"transmissionMap",o.transmissionTexture)),Promise.all(a)}}class od{constructor(n){this.parser=n,this.name=Oe.KHR_MATERIALS_VOLUME}getMaterialType(n){const i=this.parser.json.materials[n];return!i.extensions||!i.extensions[this.name]?null:Ct}extendMaterialParams(n,t){const i=this.parser,r=i.json.materials[n];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const a=[],o=r.extensions[this.name];t.thickness=o.thicknessFactor!==void 0?o.thicknessFactor:0,o.thicknessTexture!==void 0&&a.push(i.assignTexture(t,"thicknessMap",o.thicknessTexture)),t.attenuationDistance=o.attenuationDistance||1/0;const s=o.attenuationColor||[1,1,1];return t.attenuationColor=new ke().setRGB(s[0],s[1],s[2],gt),Promise.all(a)}}class sd{constructor(n){this.parser=n,this.name=Oe.KHR_MATERIALS_IOR}getMaterialType(n){const i=this.parser.json.materials[n];return!i.extensions||!i.extensions[this.name]?null:Ct}extendMaterialParams(n,t){const r=this.parser.json.materials[n];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const a=r.extensions[this.name];return t.ior=a.ior!==void 0?a.ior:1.5,Promise.resolve()}}class cd{constructor(n){this.parser=n,this.name=Oe.KHR_MATERIALS_SPECULAR}getMaterialType(n){const i=this.parser.json.materials[n];return!i.extensions||!i.extensions[this.name]?null:Ct}extendMaterialParams(n,t){const i=this.parser,r=i.json.materials[n];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const a=[],o=r.extensions[this.name];t.specularIntensity=o.specularFactor!==void 0?o.specularFactor:1,o.specularTexture!==void 0&&a.push(i.assignTexture(t,"specularIntensityMap",o.specularTexture));const s=o.specularColorFactor||[1,1,1];return t.specularColor=new ke().setRGB(s[0],s[1],s[2],gt),o.specularColorTexture!==void 0&&a.push(i.assignTexture(t,"specularColorMap",o.specularColorTexture,tn)),Promise.all(a)}}class ld{constructor(n){this.parser=n,this.name=Oe.EXT_MATERIALS_BUMP}getMaterialType(n){const i=this.parser.json.materials[n];return!i.extensions||!i.extensions[this.name]?null:Ct}extendMaterialParams(n,t){const i=this.parser,r=i.json.materials[n];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const a=[],o=r.extensions[this.name];return t.bumpScale=o.bumpFactor!==void 0?o.bumpFactor:1,o.bumpTexture!==void 0&&a.push(i.assignTexture(t,"bumpMap",o.bumpTexture)),Promise.all(a)}}class fd{constructor(n){this.parser=n,this.name=Oe.KHR_MATERIALS_ANISOTROPY}getMaterialType(n){const i=this.parser.json.materials[n];return!i.extensions||!i.extensions[this.name]?null:Ct}extendMaterialParams(n,t){const i=this.parser,r=i.json.materials[n];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const a=[],o=r.extensions[this.name];return o.anisotropyStrength!==void 0&&(t.anisotropy=o.anisotropyStrength),o.anisotropyRotation!==void 0&&(t.anisotropyRotation=o.anisotropyRotation),o.anisotropyTexture!==void 0&&a.push(i.assignTexture(t,"anisotropyMap",o.anisotropyTexture)),Promise.all(a)}}class ud{constructor(n){this.parser=n,this.name=Oe.KHR_TEXTURE_BASISU}loadTexture(n){const t=this.parser,i=t.json,r=i.textures[n];if(!r.extensions||!r.extensions[this.name])return null;const a=r.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(i.extensionsRequired&&i.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(n,a.source,o)}}class dd{constructor(n){this.parser=n,this.name=Oe.EXT_TEXTURE_WEBP}loadTexture(n){const t=this.name,i=this.parser,r=i.json,a=r.textures[n];if(!a.extensions||!a.extensions[t])return null;const o=a.extensions[t],s=r.images[o.source];let l=i.textureLoader;if(s.uri){const u=i.options.manager.getHandler(s.uri);u!==null&&(l=u)}return i.loadTextureImage(n,o.source,l)}}class pd{constructor(n){this.parser=n,this.name=Oe.EXT_TEXTURE_AVIF}loadTexture(n){const t=this.name,i=this.parser,r=i.json,a=r.textures[n];if(!a.extensions||!a.extensions[t])return null;const o=a.extensions[t],s=r.images[o.source];let l=i.textureLoader;if(s.uri){const u=i.options.manager.getHandler(s.uri);u!==null&&(l=u)}return i.loadTextureImage(n,o.source,l)}}class hd{constructor(n){this.name=Oe.EXT_MESHOPT_COMPRESSION,this.parser=n}loadBufferView(n){const t=this.parser.json,i=t.bufferViews[n];if(i.extensions&&i.extensions[this.name]){const r=i.extensions[this.name],a=this.parser.getDependency("buffer",r.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return a.then(function(s){const l=r.byteOffset||0,u=r.byteLength||0,_=r.count,p=r.byteStride,m=new Uint8Array(s,l,u);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(_,p,m,r.mode,r.filter).then(function(S){return S.buffer}):o.ready.then(function(){const S=new ArrayBuffer(_*p);return o.decodeGltfBuffer(new Uint8Array(S),_,p,m,r.mode,r.filter),S})})}else return null}}class md{constructor(n){this.name=Oe.EXT_MESH_GPU_INSTANCING,this.parser=n}createNodeMesh(n){const t=this.parser.json,i=t.nodes[n];if(!i.extensions||!i.extensions[this.name]||i.mesh===void 0)return null;const r=t.meshes[i.mesh];for(const u of r.primitives)if(u.mode!==St.TRIANGLES&&u.mode!==St.TRIANGLE_STRIP&&u.mode!==St.TRIANGLE_FAN&&u.mode!==void 0)return null;const o=i.extensions[this.name].attributes,s=[],l={};for(const u in o)s.push(this.parser.getDependency("accessor",o[u]).then(_=>(l[u]=_,l[u])));return s.length<1?null:(s.push(this.parser.createNodeMesh(n)),Promise.all(s).then(u=>{const _=u.pop(),p=_.isGroup?_.children:[_],m=u[0].count,S=[];for(const w of p){const R=new Dt,d=new Ne,c=new ua,L=new Ne(1,1,1),A=new fa(w.geometry,w.material,m);for(let T=0;T<m;T++)l.TRANSLATION&&d.fromBufferAttribute(l.TRANSLATION,T),l.ROTATION&&c.fromBufferAttribute(l.ROTATION,T),l.SCALE&&L.fromBufferAttribute(l.SCALE,T),A.setMatrixAt(T,R.compose(d,c,L));for(const T in l)if(T==="_COLOR_0"){const y=l[T];A.instanceColor=new Xo(y.array,y.itemSize,y.normalized)}else T!=="TRANSLATION"&&T!=="ROTATION"&&T!=="SCALE"&&w.geometry.setAttribute(T,l[T]);Ti.prototype.copy.call(A,w),this.parser.assignFinalMaterial(A),S.push(A)}return _.isGroup?(_.clear(),_.add(...S),_):S[0]}))}}const Ea="glTF",ln=12,Br={JSON:1313821514,BIN:5130562};class _d{constructor(n){this.name=Oe.KHR_BINARY_GLTF,this.content=null,this.body=null;const t=new DataView(n,0,ln),i=new TextDecoder;if(this.header={magic:i.decode(new Uint8Array(n.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Ea)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");const r=this.header.length-ln,a=new DataView(n,ln);let o=0;for(;o<r;){const s=a.getUint32(o,!0);o+=4;const l=a.getUint32(o,!0);if(o+=4,l===Br.JSON){const u=new Uint8Array(n,ln+o,s);this.content=i.decode(u)}else if(l===Br.BIN){const u=ln+o;this.body=n.slice(u,u+s)}o+=s}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}}class gd{constructor(n,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Oe.KHR_DRACO_MESH_COMPRESSION,this.json=n,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(n,t){const i=this.json,r=this.dracoLoader,a=n.extensions[this.name].bufferView,o=n.extensions[this.name].attributes,s={},l={},u={};for(const _ in o){const p=pi[_]||_.toLowerCase();s[p]=o[_]}for(const _ in n.attributes){const p=pi[_]||_.toLowerCase();if(o[_]!==void 0){const m=i.accessors[n.attributes[_]],S=en[m.componentType];u[p]=S.name,l[p]=m.normalized===!0}}return t.getDependency("bufferView",a).then(function(_){return new Promise(function(p,m){r.decodeDracoFile(_,function(S){for(const w in S.attributes){const R=S.attributes[w],d=l[w];d!==void 0&&(R.normalized=d)}p(S)},s,u,gt,m)})})}}class vd{constructor(){this.name=Oe.KHR_TEXTURE_TRANSFORM}extendTexture(n,t){return(t.texCoord===void 0||t.texCoord===n.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(n=n.clone(),t.texCoord!==void 0&&(n.channel=t.texCoord),t.offset!==void 0&&n.offset.fromArray(t.offset),t.rotation!==void 0&&(n.rotation=t.rotation),t.scale!==void 0&&n.repeat.fromArray(t.scale),n.needsUpdate=!0),n}}class Ed{constructor(){this.name=Oe.KHR_MESH_QUANTIZATION}}class Sa extends cs{constructor(n,t,i,r){super(n,t,i,r)}copySampleValue_(n){const t=this.resultBuffer,i=this.sampleValues,r=this.valueSize,a=n*r*3+r;for(let o=0;o!==r;o++)t[o]=i[a+o];return t}interpolate_(n,t,i,r){const a=this.resultBuffer,o=this.sampleValues,s=this.valueSize,l=s*2,u=s*3,_=r-t,p=(i-t)/_,m=p*p,S=m*p,w=n*u,R=w-u,d=-2*S+3*m,c=S-m,L=1-d,A=c-m+p;for(let T=0;T!==s;T++){const y=o[R+T+s],b=o[R+T+l]*_,I=o[w+T+s],z=o[w+T]*_;a[T]=L*y+A*b+d*I+c*z}return a}}const Sd=new ua;class Td extends Sa{interpolate_(n,t,i,r){const a=super.interpolate_(n,t,i,r);return Sd.fromArray(a).normalize().toArray(a),a}}const St={POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6},en={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Hr={9728:Xt,9729:Pt,9984:Kr,9985:xn,9986:un,9987:Vt},Gr={33071:Xr,33648:Wr,10497:Ln},Zn={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},pi={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Ut={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Md={CUBICSPLINE:void 0,LINEAR:da,STEP:os},jn={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function xd(e){return e.DefaultMaterial===void 0&&(e.DefaultMaterial=new Pn({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:rn})),e.DefaultMaterial}function Bt(e,n,t){for(const i in t.extensions)e[i]===void 0&&(n.userData.gltfExtensions=n.userData.gltfExtensions||{},n.userData.gltfExtensions[i]=t.extensions[i])}function At(e,n){n.extras!==void 0&&(typeof n.extras=="object"?Object.assign(e.userData,n.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+n.extras))}function Ad(e,n,t){let i=!1,r=!1,a=!1;for(let u=0,_=n.length;u<_;u++){const p=n[u];if(p.POSITION!==void 0&&(i=!0),p.NORMAL!==void 0&&(r=!0),p.COLOR_0!==void 0&&(a=!0),i&&r&&a)break}if(!i&&!r&&!a)return Promise.resolve(e);const o=[],s=[],l=[];for(let u=0,_=n.length;u<_;u++){const p=n[u];if(i){const m=p.POSITION!==void 0?t.getDependency("accessor",p.POSITION):e.attributes.position;o.push(m)}if(r){const m=p.NORMAL!==void 0?t.getDependency("accessor",p.NORMAL):e.attributes.normal;s.push(m)}if(a){const m=p.COLOR_0!==void 0?t.getDependency("accessor",p.COLOR_0):e.attributes.color;l.push(m)}}return Promise.all([Promise.all(o),Promise.all(s),Promise.all(l)]).then(function(u){const _=u[0],p=u[1],m=u[2];return i&&(e.morphAttributes.position=_),r&&(e.morphAttributes.normal=p),a&&(e.morphAttributes.color=m),e.morphTargetsRelative=!0,e})}function Rd(e,n){if(e.updateMorphTargets(),n.weights!==void 0)for(let t=0,i=n.weights.length;t<i;t++)e.morphTargetInfluences[t]=n.weights[t];if(n.extras&&Array.isArray(n.extras.targetNames)){const t=n.extras.targetNames;if(e.morphTargetInfluences.length===t.length){e.morphTargetDictionary={};for(let i=0,r=t.length;i<r;i++)e.morphTargetDictionary[t[i]]=i}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function bd(e){let n;const t=e.extensions&&e.extensions[Oe.KHR_DRACO_MESH_COMPRESSION];if(t?n="draco:"+t.bufferView+":"+t.indices+":"+Qn(t.attributes):n=e.indices+":"+Qn(e.attributes)+":"+e.mode,e.targets!==void 0)for(let i=0,r=e.targets.length;i<r;i++)n+=":"+Qn(e.targets[i]);return n}function Qn(e){let n="";const t=Object.keys(e).sort();for(let i=0,r=t.length;i<r;i++)n+=t[i]+":"+e[t[i]]+";";return n}function hi(e){switch(e){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Cd(e){return e.search(/\.jpe?g($|\?)/i)>0||e.search(/^data\:image\/jpeg/)===0?"image/jpeg":e.search(/\.webp($|\?)/i)>0||e.search(/^data\:image\/webp/)===0?"image/webp":e.search(/\.ktx2($|\?)/i)>0||e.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}const Ld=new Dt;class wd{constructor(n={},t={}){this.json=n,this.extensions={},this.plugins={},this.options=t,this.cache=new ju,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let i=!1,r=-1,a=!1,o=-1;if(typeof navigator<"u"){const s=navigator.userAgent;i=/^((?!chrome|android).)*safari/i.test(s)===!0;const l=s.match(/Version\/(\d+)/);r=i&&l?parseInt(l[1],10):-1,a=s.indexOf("Firefox")>-1,o=a?s.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||i&&r<17||a&&o<98?this.textureLoader=new Ko(this.options.manager):this.textureLoader=new Yo(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new ca(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(n){this.extensions=n}setPlugins(n){this.plugins=n}parse(n,t){const i=this,r=this.json,a=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([i.getDependencies("scene"),i.getDependencies("animation"),i.getDependencies("camera")])}).then(function(o){const s={scene:o[0][r.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:r.asset,parser:i,userData:{}};return Bt(a,s,r),At(s,r),Promise.all(i._invokeAll(function(l){return l.afterRoot&&l.afterRoot(s)})).then(function(){for(const l of s.scenes)l.updateMatrixWorld();n(s)})}).catch(t)}_markDefs(){const n=this.json.nodes||[],t=this.json.skins||[],i=this.json.meshes||[];for(let r=0,a=t.length;r<a;r++){const o=t[r].joints;for(let s=0,l=o.length;s<l;s++)n[o[s]].isBone=!0}for(let r=0,a=n.length;r<a;r++){const o=n[r];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(i[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(n,t){t!==void 0&&(n.refs[t]===void 0&&(n.refs[t]=n.uses[t]=0),n.refs[t]++)}_getNodeRef(n,t,i){if(n.refs[t]<=1)return i;const r=i.clone(),a=(o,s)=>{const l=this.associations.get(o);l!=null&&this.associations.set(s,l);for(const[u,_]of o.children.entries())a(_,s.children[u])};return a(i,r),r.name+="_instance_"+n.uses[t]++,r}_invokeOne(n){const t=Object.values(this.plugins);t.push(this);for(let i=0;i<t.length;i++){const r=n(t[i]);if(r)return r}return null}_invokeAll(n){const t=Object.values(this.plugins);t.unshift(this);const i=[];for(let r=0;r<t.length;r++){const a=n(t[r]);a&&i.push(a)}return i}getDependency(n,t){const i=n+":"+t;let r=this.cache.get(i);if(!r){switch(n){case"scene":r=this.loadScene(t);break;case"node":r=this._invokeOne(function(a){return a.loadNode&&a.loadNode(t)});break;case"mesh":r=this._invokeOne(function(a){return a.loadMesh&&a.loadMesh(t)});break;case"accessor":r=this.loadAccessor(t);break;case"bufferView":r=this._invokeOne(function(a){return a.loadBufferView&&a.loadBufferView(t)});break;case"buffer":r=this.loadBuffer(t);break;case"material":r=this._invokeOne(function(a){return a.loadMaterial&&a.loadMaterial(t)});break;case"texture":r=this._invokeOne(function(a){return a.loadTexture&&a.loadTexture(t)});break;case"skin":r=this.loadSkin(t);break;case"animation":r=this._invokeOne(function(a){return a.loadAnimation&&a.loadAnimation(t)});break;case"camera":r=this.loadCamera(t);break;default:if(r=this._invokeOne(function(a){return a!=this&&a.getDependency&&a.getDependency(n,t)}),!r)throw new Error("Unknown type: "+n);break}this.cache.add(i,r)}return r}getDependencies(n){let t=this.cache.get(n);if(!t){const i=this,r=this.json[n+(n==="mesh"?"es":"s")]||[];t=Promise.all(r.map(function(a,o){return i.getDependency(n,o)})),this.cache.add(n,t)}return t}loadBuffer(n){const t=this.json.buffers[n],i=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&n===0)return Promise.resolve(this.extensions[Oe.KHR_BINARY_GLTF].body);const r=this.options;return new Promise(function(a,o){i.load(hn.resolveURL(t.uri,r.path),a,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(n){const t=this.json.bufferViews[n];return this.getDependency("buffer",t.buffer).then(function(i){const r=t.byteLength||0,a=t.byteOffset||0;return i.slice(a,a+r)})}loadAccessor(n){const t=this,i=this.json,r=this.json.accessors[n];if(r.bufferView===void 0&&r.sparse===void 0){const o=Zn[r.type],s=en[r.componentType],l=r.normalized===!0,u=new s(r.count*o);return Promise.resolve(new Wt(u,o,l))}const a=[];return r.bufferView!==void 0?a.push(this.getDependency("bufferView",r.bufferView)):a.push(null),r.sparse!==void 0&&(a.push(this.getDependency("bufferView",r.sparse.indices.bufferView)),a.push(this.getDependency("bufferView",r.sparse.values.bufferView))),Promise.all(a).then(function(o){const s=o[0],l=Zn[r.type],u=en[r.componentType],_=u.BYTES_PER_ELEMENT,p=_*l,m=r.byteOffset||0,S=r.bufferView!==void 0?i.bufferViews[r.bufferView].byteStride:void 0,w=r.normalized===!0;let R,d;if(S&&S!==p){const c=Math.floor(m/S),L="InterleavedBuffer:"+r.bufferView+":"+r.componentType+":"+c+":"+r.count;let A=t.cache.get(L);A||(R=new u(s,c*S,r.count*S/_),A=new qo(R,S/_),t.cache.add(L,A)),d=new ss(A,l,m%S/_,w)}else s===null?R=new u(r.count*l):R=new u(s,m,r.count*l),d=new Wt(R,l,w);if(r.sparse!==void 0){const c=Zn.SCALAR,L=en[r.sparse.indices.componentType],A=r.sparse.indices.byteOffset||0,T=r.sparse.values.byteOffset||0,y=new L(o[1],A,r.sparse.count*c),b=new u(o[2],T,r.sparse.count*l);s!==null&&(d=new Wt(d.array.slice(),d.itemSize,d.normalized)),d.normalized=!1;for(let I=0,z=y.length;I<z;I++){const v=y[I];if(d.setX(v,b[I*l]),l>=2&&d.setY(v,b[I*l+1]),l>=3&&d.setZ(v,b[I*l+2]),l>=4&&d.setW(v,b[I*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}d.normalized=w}return d})}loadTexture(n){const t=this.json,i=this.options,a=t.textures[n].source,o=t.images[a];let s=this.textureLoader;if(o.uri){const l=i.manager.getHandler(o.uri);l!==null&&(s=l)}return this.loadTextureImage(n,a,s)}loadTextureImage(n,t,i){const r=this,a=this.json,o=a.textures[n],s=a.images[t],l=(s.uri||s.bufferView)+":"+o.sampler;if(this.textureCache[l])return this.textureCache[l];const u=this.loadImageSource(t,i).then(function(_){_.flipY=!1,_.name=o.name||s.name||"",_.name===""&&typeof s.uri=="string"&&s.uri.startsWith("data:image/")===!1&&(_.name=s.uri);const m=(a.samplers||{})[o.sampler]||{};return _.magFilter=Hr[m.magFilter]||Pt,_.minFilter=Hr[m.minFilter]||Vt,_.wrapS=Gr[m.wrapS]||Ln,_.wrapT=Gr[m.wrapT]||Ln,_.generateMipmaps=!_.isCompressedTexture&&_.minFilter!==Xt&&_.minFilter!==Pt,r.associations.set(_,{textures:n}),_}).catch(function(){return null});return this.textureCache[l]=u,u}loadImageSource(n,t){const i=this,r=this.json,a=this.options;if(this.sourceCache[n]!==void 0)return this.sourceCache[n].then(p=>p.clone());const o=r.images[n],s=self.URL||self.webkitURL;let l=o.uri||"",u=!1;if(o.bufferView!==void 0)l=i.getDependency("bufferView",o.bufferView).then(function(p){u=!0;const m=new Blob([p],{type:o.mimeType});return l=s.createObjectURL(m),l});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+n+" is missing URI and bufferView");const _=Promise.resolve(l).then(function(p){return new Promise(function(m,S){let w=m;t.isImageBitmapLoader===!0&&(w=function(R){const d=new li(R);d.needsUpdate=!0,m(d)}),t.load(hn.resolveURL(p,a.path),w,void 0,S)})}).then(function(p){return u===!0&&s.revokeObjectURL(l),At(p,o),p.userData.mimeType=o.mimeType||Cd(o.uri),p}).catch(function(p){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),p});return this.sourceCache[n]=_,_}assignTexture(n,t,i,r){const a=this;return this.getDependency("texture",i.index).then(function(o){if(!o)return null;if(i.texCoord!==void 0&&i.texCoord>0&&(o=o.clone(),o.channel=i.texCoord),a.extensions[Oe.KHR_TEXTURE_TRANSFORM]){const s=i.extensions!==void 0?i.extensions[Oe.KHR_TEXTURE_TRANSFORM]:void 0;if(s){const l=a.associations.get(o);o=a.extensions[Oe.KHR_TEXTURE_TRANSFORM].extendTexture(o,s),a.associations.set(o,l)}}return r!==void 0&&(o.colorSpace=r),n[t]=o,o})}assignFinalMaterial(n){const t=n.geometry;let i=n.material;const r=t.attributes.tangent===void 0,a=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(n.isPoints){const s="PointsMaterial:"+i.uuid;let l=this.cache.get(s);l||(l=new $o,kn.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,l.sizeAttenuation=!1,this.cache.add(s,l)),i=l}else if(n.isLine){const s="LineBasicMaterial:"+i.uuid;let l=this.cache.get(s);l||(l=new Zo,kn.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,this.cache.add(s,l)),i=l}if(r||a||o){let s="ClonedMaterial:"+i.uuid+":";r&&(s+="derivative-tangents:"),a&&(s+="vertex-colors:"),o&&(s+="flat-shading:");let l=this.cache.get(s);l||(l=i.clone(),a&&(l.vertexColors=!0),o&&(l.flatShading=!0),r&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(s,l),this.associations.set(l,this.associations.get(i))),i=l}n.material=i}getMaterialType(){return Pn}loadMaterial(n){const t=this,i=this.json,r=this.extensions,a=i.materials[n];let o;const s={},l=a.extensions||{},u=[];if(l[Oe.KHR_MATERIALS_UNLIT]){const p=r[Oe.KHR_MATERIALS_UNLIT];o=p.getMaterialType(),u.push(p.extendParams(s,a,t))}else{const p=a.pbrMetallicRoughness||{};if(s.color=new ke(1,1,1),s.opacity=1,Array.isArray(p.baseColorFactor)){const m=p.baseColorFactor;s.color.setRGB(m[0],m[1],m[2],gt),s.opacity=m[3]}p.baseColorTexture!==void 0&&u.push(t.assignTexture(s,"map",p.baseColorTexture,tn)),s.metalness=p.metallicFactor!==void 0?p.metallicFactor:1,s.roughness=p.roughnessFactor!==void 0?p.roughnessFactor:1,p.metallicRoughnessTexture!==void 0&&(u.push(t.assignTexture(s,"metalnessMap",p.metallicRoughnessTexture)),u.push(t.assignTexture(s,"roughnessMap",p.metallicRoughnessTexture))),o=this._invokeOne(function(m){return m.getMaterialType&&m.getMaterialType(n)}),u.push(Promise.all(this._invokeAll(function(m){return m.extendMaterialParams&&m.extendMaterialParams(n,s)})))}a.doubleSided===!0&&(s.side=bt);const _=a.alphaMode||jn.OPAQUE;if(_===jn.BLEND?(s.transparent=!0,s.depthWrite=!1):(s.transparent=!1,_===jn.MASK&&(s.alphaTest=a.alphaCutoff!==void 0?a.alphaCutoff:.5)),a.normalTexture!==void 0&&o!==Qt&&(u.push(t.assignTexture(s,"normalMap",a.normalTexture)),s.normalScale=new lt(1,1),a.normalTexture.scale!==void 0)){const p=a.normalTexture.scale;s.normalScale.set(p,p)}if(a.occlusionTexture!==void 0&&o!==Qt&&(u.push(t.assignTexture(s,"aoMap",a.occlusionTexture)),a.occlusionTexture.strength!==void 0&&(s.aoMapIntensity=a.occlusionTexture.strength)),a.emissiveFactor!==void 0&&o!==Qt){const p=a.emissiveFactor;s.emissive=new ke().setRGB(p[0],p[1],p[2],gt)}return a.emissiveTexture!==void 0&&o!==Qt&&u.push(t.assignTexture(s,"emissiveMap",a.emissiveTexture,tn)),Promise.all(u).then(function(){const p=new o(s);return a.name&&(p.name=a.name),At(p,a),t.associations.set(p,{materials:n}),a.extensions&&Bt(r,p,a),p})}createUniqueName(n){const t=jo.sanitizeNodeName(n||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(n){const t=this,i=this.extensions,r=this.primitiveCache;function a(s){return i[Oe.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(s,t).then(function(l){return Vr(l,s,t)})}const o=[];for(let s=0,l=n.length;s<l;s++){const u=n[s],_=bd(u),p=r[_];if(p)o.push(p.promise);else{let m;u.extensions&&u.extensions[Oe.KHR_DRACO_MESH_COMPRESSION]?m=a(u):m=Vr(new vi,u,t),r[_]={primitive:u,promise:m},o.push(m)}}return Promise.all(o)}loadMesh(n){const t=this,i=this.json,r=this.extensions,a=i.meshes[n],o=a.primitives,s=[];for(let l=0,u=o.length;l<u;l++){const _=o[l].material===void 0?xd(this.cache):this.getDependency("material",o[l].material);s.push(_)}return s.push(t.loadGeometries(o)),Promise.all(s).then(function(l){const u=l.slice(0,l.length-1),_=l[l.length-1],p=[];for(let S=0,w=_.length;S<w;S++){const R=_[S],d=o[S];let c;const L=u[S];if(d.mode===St.TRIANGLES||d.mode===St.TRIANGLE_STRIP||d.mode===St.TRIANGLE_FAN||d.mode===void 0)c=a.isSkinnedMesh===!0?new Qo(R,L):new rt(R,L),c.isSkinnedMesh===!0&&c.normalizeSkinWeights(),d.mode===St.TRIANGLE_STRIP?c.geometry=Fr(c.geometry,sa):d.mode===St.TRIANGLE_FAN&&(c.geometry=Fr(c.geometry,fi));else if(d.mode===St.LINES)c=new Jo(R,L);else if(d.mode===St.LINE_STRIP)c=new es(R,L);else if(d.mode===St.LINE_LOOP)c=new ts(R,L);else if(d.mode===St.POINTS)c=new ns(R,L);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+d.mode);Object.keys(c.geometry.morphAttributes).length>0&&Rd(c,a),c.name=t.createUniqueName(a.name||"mesh_"+n),At(c,a),d.extensions&&Bt(r,c,d),t.assignFinalMaterial(c),p.push(c)}for(let S=0,w=p.length;S<w;S++)t.associations.set(p[S],{meshes:n,primitives:S});if(p.length===1)return a.extensions&&Bt(r,p[0],a),p[0];const m=new zn;a.extensions&&Bt(r,m,a),t.associations.set(m,{meshes:n});for(let S=0,w=p.length;S<w;S++)m.add(p[S]);return m})}loadCamera(n){let t;const i=this.json.cameras[n],r=i[i.type];if(!r){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return i.type==="perspective"?t=new pn(Mt.radToDeg(r.yfov),r.aspectRatio||1,r.znear||1,r.zfar||2e6):i.type==="orthographic"&&(t=new mi(-r.xmag,r.xmag,r.ymag,-r.ymag,r.znear,r.zfar)),i.name&&(t.name=this.createUniqueName(i.name)),At(t,i),Promise.resolve(t)}loadSkin(n){const t=this.json.skins[n],i=[];for(let r=0,a=t.joints.length;r<a;r++)i.push(this._loadNodeShallow(t.joints[r]));return t.inverseBindMatrices!==void 0?i.push(this.getDependency("accessor",t.inverseBindMatrices)):i.push(null),Promise.all(i).then(function(r){const a=r.pop(),o=r,s=[],l=[];for(let u=0,_=o.length;u<_;u++){const p=o[u];if(p){s.push(p);const m=new Dt;a!==null&&m.fromArray(a.array,u*16),l.push(m)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[u])}return new is(s,l)})}loadAnimation(n){const t=this.json,i=this,r=t.animations[n],a=r.name?r.name:"animation_"+n,o=[],s=[],l=[],u=[],_=[];for(let p=0,m=r.channels.length;p<m;p++){const S=r.channels[p],w=r.samplers[S.sampler],R=S.target,d=R.node,c=r.parameters!==void 0?r.parameters[w.input]:w.input,L=r.parameters!==void 0?r.parameters[w.output]:w.output;R.node!==void 0&&(o.push(this.getDependency("node",d)),s.push(this.getDependency("accessor",c)),l.push(this.getDependency("accessor",L)),u.push(w),_.push(R))}return Promise.all([Promise.all(o),Promise.all(s),Promise.all(l),Promise.all(u),Promise.all(_)]).then(function(p){const m=p[0],S=p[1],w=p[2],R=p[3],d=p[4],c=[];for(let A=0,T=m.length;A<T;A++){const y=m[A],b=S[A],I=w[A],z=R[A],v=d[A];if(y===void 0)continue;y.updateMatrix&&y.updateMatrix();const g=i._createAnimationTracks(y,b,I,z,v);if(g)for(let P=0;P<g.length;P++)c.push(g[P])}const L=new rs(a,void 0,c);return At(L,r),L})}createNodeMesh(n){const t=this.json,i=this,r=t.nodes[n];return r.mesh===void 0?null:i.getDependency("mesh",r.mesh).then(function(a){const o=i._getNodeRef(i.meshCache,r.mesh,a);return r.weights!==void 0&&o.traverse(function(s){if(s.isMesh)for(let l=0,u=r.weights.length;l<u;l++)s.morphTargetInfluences[l]=r.weights[l]}),o})}loadNode(n){const t=this.json,i=this,r=t.nodes[n],a=i._loadNodeShallow(n),o=[],s=r.children||[];for(let u=0,_=s.length;u<_;u++)o.push(i.getDependency("node",s[u]));const l=r.skin===void 0?Promise.resolve(null):i.getDependency("skin",r.skin);return Promise.all([a,Promise.all(o),l]).then(function(u){const _=u[0],p=u[1],m=u[2];m!==null&&_.traverse(function(S){S.isSkinnedMesh&&S.bind(m,Ld)});for(let S=0,w=p.length;S<w;S++)_.add(p[S]);return _})}_loadNodeShallow(n){const t=this.json,i=this.extensions,r=this;if(this.nodeCache[n]!==void 0)return this.nodeCache[n];const a=t.nodes[n],o=a.name?r.createUniqueName(a.name):"",s=[],l=r._invokeOne(function(u){return u.createNodeMesh&&u.createNodeMesh(n)});return l&&s.push(l),a.camera!==void 0&&s.push(r.getDependency("camera",a.camera).then(function(u){return r._getNodeRef(r.cameraCache,a.camera,u)})),r._invokeAll(function(u){return u.createNodeAttachment&&u.createNodeAttachment(n)}).forEach(function(u){s.push(u)}),this.nodeCache[n]=Promise.all(s).then(function(u){let _;if(a.isBone===!0?_=new as:u.length>1?_=new zn:u.length===1?_=u[0]:_=new Ti,_!==u[0])for(let p=0,m=u.length;p<m;p++)_.add(u[p]);if(a.name&&(_.userData.name=a.name,_.name=o),At(_,a),a.extensions&&Bt(i,_,a),a.matrix!==void 0){const p=new Dt;p.fromArray(a.matrix),_.applyMatrix4(p)}else a.translation!==void 0&&_.position.fromArray(a.translation),a.rotation!==void 0&&_.quaternion.fromArray(a.rotation),a.scale!==void 0&&_.scale.fromArray(a.scale);if(!r.associations.has(_))r.associations.set(_,{});else if(a.mesh!==void 0&&r.meshCache.refs[a.mesh]>1){const p=r.associations.get(_);r.associations.set(_,{...p})}return r.associations.get(_).nodes=n,_}),this.nodeCache[n]}loadScene(n){const t=this.extensions,i=this.json.scenes[n],r=this,a=new zn;i.name&&(a.name=r.createUniqueName(i.name)),At(a,i),i.extensions&&Bt(t,a,i);const o=i.nodes||[],s=[];for(let l=0,u=o.length;l<u;l++)s.push(r.getDependency("node",o[l]));return Promise.all(s).then(function(l){for(let _=0,p=l.length;_<p;_++)a.add(l[_]);const u=_=>{const p=new Map;for(const[m,S]of r.associations)(m instanceof kn||m instanceof li)&&p.set(m,S);return _.traverse(m=>{const S=r.associations.get(m);S!=null&&p.set(m,S)}),p};return r.associations=u(a),a})}_createAnimationTracks(n,t,i,r,a){const o=[],s=n.name?n.name:n.uuid,l=[];Ut[a.path]===Ut.weights?n.traverse(function(m){m.morphTargetInfluences&&l.push(m.name?m.name:m.uuid)}):l.push(s);let u;switch(Ut[a.path]){case Ut.weights:u=dr;break;case Ut.rotation:u=pr;break;case Ut.translation:case Ut.scale:u=ur;break;default:i.itemSize===1?u=dr:u=ur;break}const _=r.interpolation!==void 0?Md[r.interpolation]:da,p=this._getArrayFromAccessor(i);for(let m=0,S=l.length;m<S;m++){const w=new u(l[m]+"."+Ut[a.path],t.array,p,_);r.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(w),o.push(w)}return o}_getArrayFromAccessor(n){let t=n.array;if(n.normalized){const i=hi(t.constructor),r=new Float32Array(t.length);for(let a=0,o=t.length;a<o;a++)r[a]=t[a]*i;t=r}return t}_createCubicSplineTrackInterpolant(n){n.createInterpolant=function(i){const r=this instanceof pr?Td:Sa;return new r(this.times,this.values,this.getValueSize()/3,i)},n.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function Pd(e,n,t){const i=n.attributes,r=new ls;if(i.POSITION!==void 0){const s=t.json.accessors[i.POSITION],l=s.min,u=s.max;if(l!==void 0&&u!==void 0){if(r.set(new Ne(l[0],l[1],l[2]),new Ne(u[0],u[1],u[2])),s.normalized){const _=hi(en[s.componentType]);r.min.multiplyScalar(_),r.max.multiplyScalar(_)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;const a=n.targets;if(a!==void 0){const s=new Ne,l=new Ne;for(let u=0,_=a.length;u<_;u++){const p=a[u];if(p.POSITION!==void 0){const m=t.json.accessors[p.POSITION],S=m.min,w=m.max;if(S!==void 0&&w!==void 0){if(l.setX(Math.max(Math.abs(S[0]),Math.abs(w[0]))),l.setY(Math.max(Math.abs(S[1]),Math.abs(w[1]))),l.setZ(Math.max(Math.abs(S[2]),Math.abs(w[2]))),m.normalized){const R=hi(en[m.componentType]);l.multiplyScalar(R)}s.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}r.expandByVector(s)}e.boundingBox=r;const o=new fs;r.getCenter(o.center),o.radius=r.min.distanceTo(r.max)/2,e.boundingSphere=o}function Vr(e,n,t){const i=n.attributes,r=[];function a(o,s){return t.getDependency("accessor",o).then(function(l){e.setAttribute(s,l)})}for(const o in i){const s=pi[o]||o.toLowerCase();s in e.attributes||r.push(a(i[o],s))}if(n.indices!==void 0&&!e.index){const o=t.getDependency("accessor",n.indices).then(function(s){e.setIndex(s)});r.push(o)}return nt.workingColorSpace!==gt&&"COLOR_0"in i&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${nt.workingColorSpace}" not supported.`),At(e,n),Pd(e,n,t),Promise.all(r).then(function(){return n.targets!==void 0?Ad(e,n.targets,t):e})}class Dd extends pa{constructor(){super();const n=new _i;n.deleteAttribute("uv");const t=new Pn({side:_t}),i=new Pn,r=new Si(16777215,900,28,2);r.position.set(.418,16.199,.3),this.add(r);const a=new rt(n,t);a.position.set(-.757,13.219,.717),a.scale.set(31.713,28.305,28.591),this.add(a);const o=new fa(n,i,6),s=new Ti;s.position.set(-10.906,2.009,1.846),s.rotation.set(0,-.195,0),s.scale.set(2.328,7.905,4.651),s.updateMatrix(),o.setMatrixAt(0,s.matrix),s.position.set(-5.607,-.754,-.758),s.rotation.set(0,.994,0),s.scale.set(1.97,1.534,3.955),s.updateMatrix(),o.setMatrixAt(1,s.matrix),s.position.set(6.167,.857,7.803),s.rotation.set(0,.561,0),s.scale.set(3.927,6.285,3.687),s.updateMatrix(),o.setMatrixAt(2,s.matrix),s.position.set(-2.017,.018,6.124),s.rotation.set(0,.333,0),s.scale.set(2.002,4.566,2.064),s.updateMatrix(),o.setMatrixAt(3,s.matrix),s.position.set(2.291,-.756,-2.621),s.rotation.set(0,-.286,0),s.scale.set(1.546,1.552,1.496),s.updateMatrix(),o.setMatrixAt(4,s.matrix),s.position.set(-2.193,-.369,-5.547),s.rotation.set(0,.516,0),s.scale.set(3.875,3.487,2.986),s.updateMatrix(),o.setMatrixAt(5,s.matrix),this.add(o);const l=new rt(n,Zt(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);const u=new rt(n,Zt(50));u.position.set(-16.109,18.021,-8.207),u.scale.set(.1,2.425,2.751),this.add(u);const _=new rt(n,Zt(17));_.position.set(14.904,12.198,-1.832),_.scale.set(.15,4.265,6.331),this.add(_);const p=new rt(n,Zt(43));p.position.set(-.462,8.89,14.52),p.scale.set(4.38,5.441,.088),this.add(p);const m=new rt(n,Zt(20));m.position.set(3.235,11.486,-12.541),m.scale.set(2.5,2,.1),this.add(m);const S=new rt(n,Zt(100));S.position.set(0,20,0),S.scale.set(1,.1,1),this.add(S)}dispose(){const n=new Set;this.traverse(t=>{t.isMesh&&(n.add(t.geometry),n.add(t.material))});for(const t of n)t.dispose()}}function Zt(e){return new us({color:0,emissive:16777215,emissiveIntensity:e})}const fn={hero:{yaw:.46,pitch:.76,lift:0,detail:0},top:{yaw:0,pitch:1.5707,lift:0,detail:0},components:{yaw:.46,pitch:.56,lift:1.8,detail:0},touch:{yaw:.32,pitch:1,lift:0,detail:1}},yn=[];for(const e of[-3,3])for(const n of[0,1])for(const t of[-2.18,2.18])yn.push(new Ne(e,n,t));for(const[e,n]of[[4.4,.57],[4.74,1.7],[4.4,3.35],[3.7,3.9]])yn.push(new Ne(e,.12,n));for(let e=0;e<16;e++)yn.push(new Ne(2.1+.82*Math.cos(e*Math.PI/8),.15,3.82+.82*Math.sin(e*Math.PI/8)));async function Id(e,n){const{scene:t}=await new Zu().loadAsync(new URL("instrument.glb",document.baseURI).href),i=t.getObjectByName("bars");if(!i)throw new Error("Missing chime bars");const r=document.createElement("canvas"),a=r.getContext("webgl2",{alpha:!0,antialias:!0});if(!a||!(a.getExtension("EXT_color_buffer_float")||a.getExtension("EXT_color_buffer_half_float")))throw new Error("WebGL 2 with floating-point render targets unavailable");const o=new $u({canvas:r,context:a,alpha:!0,antialias:!0});o.setPixelRatio(Math.min(2,window.devicePixelRatio||1)),o.toneMapping=oa,o.toneMappingExposure=1.05,o.shadowMap.enabled=!0,o.shadowMap.type=xt,o.shadowMap.autoUpdate=!1,o.shadowMap.needsUpdate=!0;const s=new pa,l=new mi(-1,1,1,-1,.1,50),u=new Dd,_=new ui(o),p=_.fromScene(u,.034);s.environment=p.texture,s.environmentIntensity=.46,u.dispose(),_.dispose();const m=new la(16775664,1.65);m.position.set(-3,10,4),m.castShadow=!0,Object.assign(m.shadow.camera,{left:-6,right:6,top:6,bottom:-6,far:25}),m.shadow.camera.updateProjectionMatrix(),m.shadow.mapSize.set(1024,1024),m.shadow.radius=12,m.shadow.blurSamples=8,m.shadow.normalBias=.014,m.shadow.bias=-2e-4;const S=new Si(15068671,12);S.position.set(-2.2,3.8,-3.5);const w=new rt(new Ei(24,24),new ds({opacity:.12,color:1186336}));w.rotation.x=-Math.PI/2,w.position.y=-.01,w.receiveShadow=!0,t.traverse(F=>{F instanceof rt&&(F.castShadow=F.receiveShadow=!0)}),s.add(t,w,m,S),r.tabIndex=0,r.setAttribute("aria-label","3D model of Return. Drag or use the arrow keys to rotate. Press Home to reset the view."),Object.assign(r.style,{display:"block",width:"100%",height:"100%",touchAction:"none",cursor:"grab"});let R={...fn[n]},d=0,c=0,L=0,A=!1;const T=[-2.54,.89].flatMap(F=>[-1.75,1.75].map(K=>new Ne(F,0,K))),y=[...yn,...T],b=new Ne,I=()=>{const{yaw:F,pitch:K,lift:V,detail:ee}=R;i.position.y!==V&&(o.shadowMap.needsUpdate=!0),i.position.y=V,l.position.setFromSphericalCoords(18,Math.PI/2-K,F),l.lookAt(0,0,0),l.updateMatrixWorld();for(const W of T)W.y=1.34+V;let H=1/0,ce=-1/0,_e=1/0,Re=-1/0;for(const W of y)b.copy(W).applyMatrix4(l.matrixWorldInverse),H=Math.min(H,b.x),ce=Math.max(ce,b.x),_e=Math.min(_e,b.y),Re=Math.max(Re,b.y);const De=d/c;b.set(2.1,.2,3.82).applyMatrix4(l.matrixWorldInverse);const Ze=Mt.lerp((H+ce)/2,b.x,ee),Ye=Mt.lerp((_e+Re)/2,b.y,ee),He=Mt.lerp(Math.max(Re-_e,(ce-H)/De)*.55,Math.max(1.35,1.4/De),ee);l.left=Ze-He*De,l.right=Ze+He*De,l.top=Ye+He,l.bottom=Ye-He,l.updateProjectionMatrix(),o.render(s,l)},z=()=>{A||e.clientWidth===d&&e.clientHeight===c||(d=Math.max(1,e.clientWidth),c=Math.max(1,e.clientHeight),o.setSize(d,c,!1),I())},v=new ResizeObserver(z);z(),e.append(r),v.observe(e);const g=F=>{if(A)return;cancelAnimationFrame(L),n=F;const K={...R},V=fn[F];if(K.pitch===V.pitch&&K.yaw===V.yaw&&K.lift===V.lift&&K.detail===V.detail)return;const ee=performance.now(),H=window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:580,ce=Mt.euclideanModulo(V.yaw-K.yaw+Math.PI,2*Math.PI)-Math.PI,_e=Re=>{const De=H?Mt.smoothstep(Re-ee,0,H):1;R={yaw:K.yaw+ce*De,pitch:Mt.lerp(K.pitch,V.pitch,De),lift:Mt.lerp(K.lift,V.lift,De),detail:Mt.lerp(K.detail,V.detail,De)},I(),De<1&&(L=requestAnimationFrame(_e))};_e(ee)},P=()=>g(n),B=(F,K)=>{cancelAnimationFrame(L),R.lift=fn[n].lift,R.detail=fn[n].detail,R.yaw+=F,R.pitch=Mt.clamp(R.pitch+K,.1,fn.top.pitch),L=requestAnimationFrame(I)};let X=null;return r.onpointerdown=F=>{F.button!==0||X||(r.setPointerCapture(F.pointerId),r.style.cursor="grabbing",X={id:F.pointerId,x:F.clientX,y:F.clientY})},r.onpointermove=F=>{!X||X.id!==F.pointerId||(B((X.x-F.clientX)*.01,(F.clientY-X.y)*.008),X.x=F.clientX,X.y=F.clientY)},r.onlostpointercapture=()=>{X=null,r.style.cursor="grab"},r.onkeydown=F=>{if(!(F.ctrlKey||F.altKey||F.metaKey)){switch(F.key){case"Home":P();break;case"ArrowLeft":B(-.16,0);break;case"ArrowRight":B(.16,0);break;case"ArrowDown":B(0,-.12);break;case"ArrowUp":B(0,.12);break;default:return}F.preventDefault()}},{setView:g,reset:P,dispose(){A=!0,cancelAnimationFrame(L),v.disconnect(),r.remove(),s.traverse(F=>{F instanceof rt&&(F.geometry.dispose(),(Array.isArray(F.material)?F.material:[F.material]).forEach(V=>V.dispose()))}),p.dispose(),m.shadow.dispose(),o.dispose()}}}export{Id as mountModel};
