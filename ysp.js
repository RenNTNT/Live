/**
 * ysp-sign-runtime.purejs.js —— 无 WebAssembly 编译版签名钩子
 * 把 keygen_bg.wasm 用 wasm2js 转成等价纯 JS 并内联，签名结果与真 WASM
 * 逐字一致；全程同步，main() 仍可同步 return {url}，App 一字不改。
 */
(function (global) {
  "use strict";
  var YSP_APPID = "519748109", YSP_VERSION = "v1";
  var YSP_HOST = "www.yangshipin.cn", YSP_PROTOCOL = "https:";
  var STATE = {
    "cctvh5openapi.state.guid": "", "cctvh5openapi.state.ts": "",
    "cctvh5openapi.state.token": "", "cctvh5openapi.state.input": "",
    "cctvh5openapi.state.version": YSP_VERSION,
    "cctvh5openapi.state.yspappid": YSP_APPID,
    "window.location.host": YSP_HOST,
    "window.location.protocol": YSP_PROTOCOL
  };
  function stateGet(k) { return Object.prototype.hasOwnProperty.call(STATE, k) ? STATE[k] : ""; }

  var mem = null, heap = null, dv = null, expMalloc = null, expFree = null, expAddStack = null;
  function refresh() { if (!heap || heap.buffer !== mem.buffer) { heap = new Uint8Array(mem.buffer); dv = new DataView(mem.buffer); } }
  function utf8Encode(s) { return new TextEncoder().encode(String(s)); }
  function utf8Decode(p, n) { refresh(); return new TextDecoder("utf-8").decode(heap.subarray(p, p + n)); }
  function writeU32(o, v) { refresh(); dv.setUint32(o, v >>> 0, true); }
  function readU32(o) { refresh(); return dv.getUint32(o, true); }

  var HANDLE_BASE = 132, HANDLE_POOL = 32;
  var handleSlots = new Array(HANDLE_POOL).fill(""), handleCursor = 0;
  function allocHandle(s) { var i = handleCursor % HANDLE_POOL; handleCursor = (handleCursor + 1) % HANDLE_POOL; handleSlots[i] = s == null ? "" : String(s); return HANDLE_BASE + i; }
  function handleGet(h) { var i = h - HANDLE_BASE; return (i >= 0 && i < HANDLE_POOL) ? handleSlots[i] : ""; }

  /* wbg 导入桩：与 wasm-bindgen 契约一致，导出回填后可用 */
  var wbg = {
    "__wbg_get_9c1840f7ecd81363": function (addr, len) { return allocHandle(stateGet(utf8Decode(addr, len))); },
    "__wbindgen_string_get": function (out, h) {
      var b = utf8Encode(handleGet(h));
      var ptr = expMalloc(b.length, 1);
      refresh(); heap.set(b, ptr);
      writeU32(out, ptr); writeU32(out + 4, b.length);
    },
    "__wbindgen_object_drop_ref": function (h) { var i = h - HANDLE_BASE; if (i >= 0 && i < HANDLE_POOL) handleSlots[i] = ""; }
  };
  global.__WASM_WBG__ = wbg;

  /* ---- 以下为 wasm2js 等价实现（内联） ---- */
(function(global){
"use strict";
var __W2JS__=(function(){
var __WBG__=global.__WASM_WBG__;
var wbg = __WBG__;

  var bufferView;
  var base64ReverseLookup = new Uint8Array(123/*'z'+1*/);
  for (var i = 25; i >= 0; --i) {
    base64ReverseLookup[48+i] = 52+i; // '0-9'
    base64ReverseLookup[65+i] = i; // 'A-Z'
    base64ReverseLookup[97+i] = 26+i; // 'a-z'
  }
  base64ReverseLookup[43] = 62; // '+'
  base64ReverseLookup[47] = 63; // '/'
  /** @noinline Inlining this function would mean expanding the base64 string 4x times in the source code, which Closure seems to be happy to do. */
  function base64DecodeToExistingUint8Array(uint8Array, offset, b64) {
    var b1, b2, i = 0, j = offset, bLength = b64.length, end = offset + (bLength*3>>2) - (b64[bLength-2] == '=') - (b64[bLength-1] == '=');
    for (; i < bLength; i += 4) {
      b1 = base64ReverseLookup[b64.charCodeAt(i+1)];
      b2 = base64ReverseLookup[b64.charCodeAt(i+2)];
      uint8Array[j++] = base64ReverseLookup[b64.charCodeAt(i)] << 2 | b1 >> 4;
      if (j < end) uint8Array[j++] = b1 << 4 | b2 >> 2;
      if (j < end) uint8Array[j++] = b2 << 6 | base64ReverseLookup[b64.charCodeAt(i+3)];
    }
  }
function initActiveSegments(imports) {
  base64DecodeToExistingUint8Array(bufferView, 1048576, "L1VzZXJzL3dhbmdzaG91bWluZy8uY2FyZ28vcmVnaXN0cnkvc3JjL2luZGV4LmNyYXRlcy5pby0xOTQ5Y2Y4YzZiNWI1NTdmL3dhc20tYmluZGdlbi0wLjIuOTMvc3JjL2NvbnZlcnQvc2xpY2VzLnJzAAAAABAAcgAAABwBAAAOAAAAL1VzZXJzL3dhbmdzaG91bWluZy8ucnVzdHVwL3Rvb2xjaGFpbnMvc3RhYmxlLWFhcmNoNjQtYXBwbGUtZGFyd2luL2xpYi9ydXN0bGliL3NyYy9ydXN0L2xpYnJhcnkvYWxsb2Mvc3JjL3NsaWNlLnJzAACEABAAcgAAAKEAAAAZAAAAL1VzZXJzL3dhbmdzaG91bWluZy8ucnVzdHVwL3Rvb2xjaGFpbnMvc3RhYmxlLWFhcmNoNjQtYXBwbGUtZGFyd2luL2xpYi9ydXN0bGliL3NyYy9ydXN0L2xpYnJhcnkvYWxsb2Mvc3JjL3Jhd192ZWMucnMIARAAdAAAACgCAAARAAAAY2N0dmg1b3BlbmFwaS5zdGF0ZS52ZXJzaW9uY2N0dmg1b3BlbmFwaS5zdGF0ZS5ndWlkOwEAAAAAAAAAvwEQAAEAAABndWlkIHRhZzogAADQARAACgAAAGNjdHZoNW9wZW5hcGkuc3RhdGUueXNwYXBwaWR5c3BhcHBpZDoAAAAAAhAACQAAAL8BEAABAAAAeXNwYXBwaWQgdGFnOiAAABwCEAAOAAAAd2luZG93LmxvY2F0aW9uLmhvc3Rob3N0OgAAAEgCEAAFAAAAvwEQAAEAAABob3N0IHRhZzogAABgAhAACgAAAHdpbmRvdy5sb2NhdGlvbi5wcm90b2NvbHByb3RvY29sOgAAAIwCEAAJAAAAvwEQAAEAAABwcm90b2NvbCB0YWc6IAAAqAIQAA4AAABjY3R2aDVvcGVuYXBpLnN0YXRlLnRva2VudG9rZW46ANkCEAAGAAAAvwEQAAEAAAB0b2tlbiB0YWc6IADwAhAACwAAAGNjdHZoNW9wZW5hcGkuc3RhdGUuaW5wdXRpbnB1dDoAHQMQAAYAAAC/ARAAAQAAAGlucHV0IHRhZzogADQDEAALAAAAY2N0dmg1b3BlbmFwaS5zdGF0ZS50c3RzIHRhZzogAABeAxAACAAAAAEAAAAAAAAAdG9rZW5fcm5kO3JuZCBpbnB1dDogAAAAggMQAAsAAABvdXRwdXQgcm5kOiCYAxAADAAAAG1kNSBpbnB1dDogAKwDEAALAAAAb3V0cHV0IHNpZ25hdHVyZTogAADAAxAAEg==");
  base64DecodeToExistingUint8Array(bufferView, 1049572, "AQAAAAMAAABjYW5ub3QgYWNjZXNzIGEgVGhyZWFkIExvY2FsIFN0b3JhZ2UgdmFsdWUgZHVyaW5nIG9yIGFmdGVyIGRlc3RydWN0aW9uL1VzZXJzL3dhbmdzaG91bWluZy8ucnVzdHVwL3Rvb2xjaGFpbnMvc3RhYmxlLWFhcmNoNjQtYXBwbGUtZGFyd2luL2xpYi9ydXN0bGliL3NyYy9ydXN0L2xpYnJhcnkvc3RkL3NyYy90aHJlYWQvbG9jYWwucnMAAAAyBBAAdwAAABABAAAaAAAABAAAAC9Vc2Vycy93YW5nc2hvdW1pbmcvLmNhcmdvL3JlZ2lzdHJ5L3NyYy9pbmRleC5jcmF0ZXMuaW8tMTk0OWNmOGM2YjViNTU3Zi93YXNtLWJpbmRnZW4tMC4yLjkzL3NyYy9jb252ZXJ0L3NsaWNlcy5ycwAAwAQQAHIAAADgAAAAAQAAAIA=");
  base64DecodeToExistingUint8Array(bufferView, 1049988, "AQAAAAAAAAAvcnVzdGMvNGViMTYxMjUwZTM0MGM4ZjQ4ZjY2ZTJiOTI5ZWY0YTViZWQ3YzE4MS9saWJyYXJ5L2FsbG9jL3NyYy9zdHJpbmcucnMAjAUQAEsAAACNBQAAGwAAAC9ydXN0Yy80ZWIxNjEyNTBlMzQwYzhmNDhmNjZlMmI5MjllZjRhNWJlZDdjMTgxL2xpYnJhcnkvYWxsb2Mvc3JjL3Jhd192ZWMucnPoBRAATAAAACgCAAARAAAACAAAAAwAAAAEAAAACQAAAAoAAAALAAAAL3J1c3QvZGVwcy9kbG1hbGxvYy0wLjIuNy9zcmMvZGxtYWxsb2MucnNhc3NlcnRpb24gZmFpbGVkOiBwc2l6ZSA+PSBzaXplICsgbWluX292ZXJoZWFkAFwGEAApAAAAqAQAAAkAAABhc3NlcnRpb24gZmFpbGVkOiBwc2l6ZSA8PSBzaXplICsgbWF4X292ZXJoZWFkAABcBhAAKQAAAK4EAAANAAAAQWNjZXNzRXJyb3JtZW1vcnkgYWxsb2NhdGlvbiBvZiAgYnl0ZXMgZmFpbGVkAAAADwcQABUAAAAkBxAADQAAAGxpYnJhcnkvc3RkL3NyYy9hbGxvYy5yc0QHEAAYAAAAYwEAAAkAAAAIAAAADAAAAAQAAAAMAAAAAAAAAAgAAAAEAAAADQAAAAAAAAAIAAAABAAAAA4AAAAPAAAAEAAAABEAAAASAAAAEAAAAAQAAAATAAAAFAAAABUAAAAWAAAARXJyb3IAAAAXAAAADAAAAAQAAAAYAAAAGQAAABoAAABjYXBhY2l0eSBvdmVyZmxvdwAAAOQHEAARAAAAbGlicmFyeS9hbGxvYy9zcmMvcmF3X3ZlYy5ycwAIEAAcAAAAKAIAABEAAABsaWJyYXJ5L2FsbG9jL3NyYy9zdHJpbmcucnMALAgQABsAAADqAQAAFw==");
  base64DecodeToExistingUint8Array(bufferView, 1050720, "AQAAABsAAABhIGZvcm1hdHRpbmcgdHJhaXQgaW1wbGVtZW50YXRpb24gcmV0dXJuZWQgYW4gZXJyb3Igd2hlbiB0aGUgdW5kZXJseWluZyBzdHJlYW0gZGlkIG5vdGxpYnJhcnkvYWxsb2Mvc3JjL2ZtdC5ycwAAvggQABgAAACKAgAADgAAACwIEAAbAAAAjQUAABsAAAA6IAAAAQAAAAAAAAD4CBAAAgAAAH0gfTB4MDAwMTAyMDMwNDA1MDYwNzA4MDkxMDExMTIxMzE0MTUxNjE3MTgxOTIwMjEyMjIzMjQyNTI2MjcyODI5MzAzMTMyMzMzNDM1MzYzNzM4Mzk0MDQxNDI0MzQ0NDU0NjQ3NDg0OTUwNTE1MjUzNTQ1NTU2NTc1ODU5NjA2MTYyNjM2NDY1NjY2NzY4Njk3MDcxNzI3Mzc0NzU3Njc3Nzg3OTgwODE4MjgzODQ4NTg2ODc4ODg5OTA5MTkyOTM5NDk1OTY5Nzk4OTk=");
}
function wasm2js_trap() { throw new Error('abort'); }

function asmFunc(imports) {
 var buffer = new ArrayBuffer(1114112);
 var HEAP8 = new Int8Array(buffer);
 var HEAP16 = new Int16Array(buffer);
 var HEAP32 = new Int32Array(buffer);
 var HEAPU8 = new Uint8Array(buffer);
 var HEAPU16 = new Uint16Array(buffer);
 var HEAPU32 = new Uint32Array(buffer);
 var HEAPF32 = new Float32Array(buffer);
 var HEAPF64 = new Float64Array(buffer);
 var Math_imul = Math.imul;
 var Math_fround = Math.fround;
 var Math_abs = Math.abs;
 var Math_clz32 = Math.clz32;
 var Math_min = Math.min;
 var Math_max = Math.max;
 var Math_floor = Math.floor;
 var Math_ceil = Math.ceil;
 var Math_trunc = Math.trunc;
 var Math_sqrt = Math.sqrt;
 var wbg = imports.wbg;
 var fimport$0 = wbg.__wbg_get_9c1840f7ecd81363;
 var fimport$1 = wbg.__wbindgen_string_get;
 var fimport$2 = wbg.__wbindgen_object_drop_ref;
 var global$0 = 1048576;
 function $0($1_1) {
  $1_1 = $1_1 | 0;
  var $2_1 = 0, $3_1 = 0, $4_1 = 0, $5_1 = 0, $6_1 = 0, $7_1 = 0, $8_1 = 0, $19_1 = 0, $10_1 = 0, i64toi32_i32$1 = 0, $9_1 = 0, i64toi32_i32$2 = 0, i64toi32_i32$0 = 0, $325 = 0, $392 = 0, $797 = 0, $885 = 0, $1069 = 0, $248 = 0, $580 = 0, $11_1 = 0, $11$hi = 0, $747 = 0, wasm2js_i32$0 = 0, wasm2js_i32$1 = 0;
  $9_1 = global$0 - 16 | 0;
  global$0 = $9_1;
  block : {
   block19 : {
    block20 : {
     block1 : {
      block16 : {
       block4 : {
        block2 : {
         if ($1_1 >>> 0 >= 245 >>> 0) {
          $19_1 = 0;
          if ($1_1 >>> 0 >= -65587 >>> 0) {
           break block
          }
          $2_1 = $1_1 + 11 | 0;
          $6_1 = $2_1 & -8 | 0;
          $10_1 = HEAP32[1051572 >> 2] | 0;
          if (!$10_1) {
           break block1
          }
          $8_1 = 31;
          $5_1 = 0 - $6_1 | 0;
          if ($1_1 >>> 0 <= 16777204 >>> 0) {
           $1_1 = Math_clz32($2_1 >>> 8 | 0);
           $8_1 = ((($6_1 >>> (6 - $1_1 | 0) | 0) & 1 | 0) - ($1_1 << 1 | 0) | 0) + 62 | 0;
          }
          $2_1 = HEAP32[(($8_1 << 2 | 0) + 1051160 | 0) >> 2] | 0;
          if (!$2_1) {
           $1_1 = 0;
           break block2;
          }
          $1_1 = 0;
          $4_1 = $6_1 << (($8_1 | 0) != (31 | 0) ? 25 - ($8_1 >>> 1 | 0) | 0 : 0) | 0;
          label : while (1) {
           block3 : {
            $7_1 = (HEAP32[($2_1 + 4 | 0) >> 2] | 0) & -8 | 0;
            if ($7_1 >>> 0 < $6_1 >>> 0) {
             break block3
            }
            $7_1 = $7_1 - $6_1 | 0;
            if ($7_1 >>> 0 >= $5_1 >>> 0) {
             break block3
            }
            $3_1 = $2_1;
            $5_1 = $7_1;
            if ($5_1) {
             break block3
            }
            $5_1 = 0;
            $1_1 = $2_1;
            break block4;
           }
           $7_1 = HEAP32[($2_1 + 20 | 0) >> 2] | 0;
           $2_1 = HEAP32[(($2_1 + (($4_1 >>> 29 | 0) & 4 | 0) | 0) + 16 | 0) >> 2] | 0;
           $1_1 = $7_1 ? (($7_1 | 0) != ($2_1 | 0) ? $7_1 : $1_1) : $1_1;
           $4_1 = $4_1 << 1 | 0;
           if ($2_1) {
            continue label
           }
           break label;
          };
          break block2;
         }
         $3_1 = HEAP32[1051568 >> 2] | 0;
         $6_1 = $1_1 >>> 0 < 11 >>> 0 ? 16 : ($1_1 + 11 | 0) & 504 | 0;
         $1_1 = $6_1 >>> 3 | 0;
         $2_1 = $3_1 >>> $1_1 | 0;
         if ($2_1 & 3 | 0) {
          block5 : {
           $7_1 = (($2_1 ^ -1 | 0) & 1 | 0) + $1_1 | 0;
           $1_1 = $7_1 << 3 | 0;
           $4_1 = $1_1 + 1051304 | 0;
           $2_1 = HEAP32[($1_1 + 1051312 | 0) >> 2] | 0;
           $5_1 = HEAP32[($2_1 + 8 | 0) >> 2] | 0;
           if (($4_1 | 0) != ($5_1 | 0)) {
            HEAP32[($5_1 + 12 | 0) >> 2] = $4_1;
            HEAP32[($4_1 + 8 | 0) >> 2] = $5_1;
            break block5;
           }
           (wasm2js_i32$0 = 1051568, wasm2js_i32$1 = $3_1 & (__wasm_rotl_i32(-2 | 0, $7_1 | 0) | 0) | 0), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
          }
          HEAP32[($2_1 + 4 | 0) >> 2] = $1_1 | 3 | 0;
          $1_1 = $1_1 + $2_1 | 0;
          HEAP32[($1_1 + 4 | 0) >> 2] = HEAP32[($1_1 + 4 | 0) >> 2] | 0 | 1 | 0;
          $19_1 = $2_1 + 8 | 0;
          break block;
         }
         if ($6_1 >>> 0 <= (HEAP32[1051576 >> 2] | 0) >>> 0) {
          break block1
         }
         block9 : {
          block10 : {
           if (!$2_1) {
            $1_1 = HEAP32[1051572 >> 2] | 0;
            if (!$1_1) {
             break block1
            }
            $3_1 = HEAP32[(((__wasm_ctz_i32($1_1 | 0) | 0) << 2 | 0) + 1051160 | 0) >> 2] | 0;
            $5_1 = ((HEAP32[($3_1 + 4 | 0) >> 2] | 0) & -8 | 0) - $6_1 | 0;
            $2_1 = $3_1;
            label2 : while (1) {
             block6 : {
              $1_1 = HEAP32[($3_1 + 16 | 0) >> 2] | 0;
              if ($1_1) {
               break block6
              }
              $1_1 = HEAP32[($3_1 + 20 | 0) >> 2] | 0;
              if ($1_1) {
               break block6
              }
              $8_1 = HEAP32[($2_1 + 24 | 0) >> 2] | 0;
              block8 : {
               block7 : {
                $1_1 = HEAP32[($2_1 + 12 | 0) >> 2] | 0;
                if (($2_1 | 0) == ($1_1 | 0)) {
                 $1_1 = HEAP32[($2_1 + 20 | 0) >> 2] | 0;
                 $3_1 = HEAP32[($2_1 + ($1_1 ? 20 : 16) | 0) >> 2] | 0;
                 if ($3_1) {
                  break block7
                 }
                 $1_1 = 0;
                 break block8;
                }
                $3_1 = HEAP32[($2_1 + 8 | 0) >> 2] | 0;
                HEAP32[($3_1 + 12 | 0) >> 2] = $1_1;
                HEAP32[($1_1 + 8 | 0) >> 2] = $3_1;
                break block8;
               }
               $4_1 = $1_1 ? $2_1 + 20 | 0 : $2_1 + 16 | 0;
               label1 : while (1) {
                $7_1 = $4_1;
                $1_1 = $3_1;
                $3_1 = HEAP32[($1_1 + 20 | 0) >> 2] | 0;
                $4_1 = $3_1 ? $1_1 + 20 | 0 : $1_1 + 16 | 0;
                $3_1 = HEAP32[($1_1 + ($3_1 ? 20 : 16) | 0) >> 2] | 0;
                if ($3_1) {
                 continue label1
                }
                break label1;
               };
               HEAP32[$7_1 >> 2] = 0;
              }
              if (!$8_1) {
               break block9
              }
              $3_1 = ((HEAP32[($2_1 + 28 | 0) >> 2] | 0) << 2 | 0) + 1051160 | 0;
              if (($2_1 | 0) != (HEAP32[$3_1 >> 2] | 0 | 0)) {
               HEAP32[($8_1 + ((HEAP32[($8_1 + 16 | 0) >> 2] | 0 | 0) == ($2_1 | 0) ? 16 : 20) | 0) >> 2] = $1_1;
               if (!$1_1) {
                break block9
               }
               break block10;
              }
              HEAP32[$3_1 >> 2] = $1_1;
              if ($1_1) {
               break block10
              }
              (wasm2js_i32$0 = 1051572, wasm2js_i32$1 = (HEAP32[1051572 >> 2] | 0) & (__wasm_rotl_i32(-2 | 0, HEAP32[($2_1 + 28 | 0) >> 2] | 0 | 0) | 0) | 0), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
              break block9;
             }
             $3_1 = ((HEAP32[($1_1 + 4 | 0) >> 2] | 0) & -8 | 0) - $6_1 | 0;
             $248 = $3_1;
             $3_1 = $3_1 >>> 0 < $5_1 >>> 0;
             $5_1 = $3_1 ? $248 : $5_1;
             $2_1 = $3_1 ? $1_1 : $2_1;
             $3_1 = $1_1;
             continue label2;
            };
           }
           block11 : {
            $4_1 = 2 << $1_1 | 0;
            $7_1 = __wasm_ctz_i32(($4_1 | (0 - $4_1 | 0) | 0) & ($2_1 << $1_1 | 0) | 0 | 0) | 0;
            $2_1 = $7_1 << 3 | 0;
            $4_1 = $2_1 + 1051304 | 0;
            $1_1 = HEAP32[($2_1 + 1051312 | 0) >> 2] | 0;
            $5_1 = HEAP32[($1_1 + 8 | 0) >> 2] | 0;
            if (($4_1 | 0) != ($5_1 | 0)) {
             HEAP32[($5_1 + 12 | 0) >> 2] = $4_1;
             HEAP32[($4_1 + 8 | 0) >> 2] = $5_1;
             break block11;
            }
            (wasm2js_i32$0 = 1051568, wasm2js_i32$1 = $3_1 & (__wasm_rotl_i32(-2 | 0, $7_1 | 0) | 0) | 0), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
           }
           HEAP32[($1_1 + 4 | 0) >> 2] = $6_1 | 3 | 0;
           $7_1 = $1_1 + $6_1 | 0;
           $4_1 = $2_1 - $6_1 | 0;
           HEAP32[($7_1 + 4 | 0) >> 2] = $4_1 | 1 | 0;
           HEAP32[($1_1 + $2_1 | 0) >> 2] = $4_1;
           $5_1 = HEAP32[1051576 >> 2] | 0;
           if ($5_1) {
            $2_1 = ($5_1 & -8 | 0) + 1051304 | 0;
            $3_1 = HEAP32[1051584 >> 2] | 0;
            block12 : {
             $6_1 = HEAP32[1051568 >> 2] | 0;
             $5_1 = 1 << ($5_1 >>> 3 | 0) | 0;
             if (!($6_1 & $5_1 | 0)) {
              HEAP32[1051568 >> 2] = $5_1 | $6_1 | 0;
              $325 = $2_1;
              break block12;
             }
             $325 = HEAP32[($2_1 + 8 | 0) >> 2] | 0;
            }
            $5_1 = $325;
            HEAP32[($2_1 + 8 | 0) >> 2] = $3_1;
            HEAP32[($5_1 + 12 | 0) >> 2] = $3_1;
            HEAP32[($3_1 + 12 | 0) >> 2] = $2_1;
            HEAP32[($3_1 + 8 | 0) >> 2] = $5_1;
           }
           HEAP32[1051584 >> 2] = $7_1;
           HEAP32[1051576 >> 2] = $4_1;
           $19_1 = $1_1 + 8 | 0;
           break block;
          }
          HEAP32[($1_1 + 24 | 0) >> 2] = $8_1;
          $3_1 = HEAP32[($2_1 + 16 | 0) >> 2] | 0;
          if ($3_1) {
           HEAP32[($1_1 + 16 | 0) >> 2] = $3_1;
           HEAP32[($3_1 + 24 | 0) >> 2] = $1_1;
          }
          $3_1 = HEAP32[($2_1 + 20 | 0) >> 2] | 0;
          if (!$3_1) {
           break block9
          }
          HEAP32[($1_1 + 20 | 0) >> 2] = $3_1;
          HEAP32[($3_1 + 24 | 0) >> 2] = $1_1;
         }
         block15 : {
          block13 : {
           if ($5_1 >>> 0 >= 16 >>> 0) {
            HEAP32[($2_1 + 4 | 0) >> 2] = $6_1 | 3 | 0;
            $4_1 = $2_1 + $6_1 | 0;
            HEAP32[($4_1 + 4 | 0) >> 2] = $5_1 | 1 | 0;
            HEAP32[($4_1 + $5_1 | 0) >> 2] = $5_1;
            $7_1 = HEAP32[1051576 >> 2] | 0;
            if (!$7_1) {
             break block13
            }
            $1_1 = ($7_1 & -8 | 0) + 1051304 | 0;
            $3_1 = HEAP32[1051584 >> 2] | 0;
            block14 : {
             $6_1 = HEAP32[1051568 >> 2] | 0;
             $7_1 = 1 << ($7_1 >>> 3 | 0) | 0;
             if (!($6_1 & $7_1 | 0)) {
              HEAP32[1051568 >> 2] = $6_1 | $7_1 | 0;
              $392 = $1_1;
              break block14;
             }
             $392 = HEAP32[($1_1 + 8 | 0) >> 2] | 0;
            }
            $7_1 = $392;
            HEAP32[($1_1 + 8 | 0) >> 2] = $3_1;
            HEAP32[($7_1 + 12 | 0) >> 2] = $3_1;
            HEAP32[($3_1 + 12 | 0) >> 2] = $1_1;
            HEAP32[($3_1 + 8 | 0) >> 2] = $7_1;
            break block13;
           }
           $1_1 = $5_1 + $6_1 | 0;
           HEAP32[($2_1 + 4 | 0) >> 2] = $1_1 | 3 | 0;
           $1_1 = $1_1 + $2_1 | 0;
           HEAP32[($1_1 + 4 | 0) >> 2] = HEAP32[($1_1 + 4 | 0) >> 2] | 0 | 1 | 0;
           break block15;
          }
          HEAP32[1051584 >> 2] = $4_1;
          HEAP32[1051576 >> 2] = $5_1;
         }
         $19_1 = $2_1 + 8 | 0;
         break block;
        }
        if (!($1_1 | $3_1 | 0)) {
         $3_1 = 0;
         $1_1 = 2 << $8_1 | 0;
         $1_1 = ($1_1 | (0 - $1_1 | 0) | 0) & $10_1 | 0;
         if (!$1_1) {
          break block1
         }
         $1_1 = HEAP32[(((__wasm_ctz_i32($1_1 | 0) | 0) << 2 | 0) + 1051160 | 0) >> 2] | 0;
        }
        if (!$1_1) {
         break block16
        }
       }
       label3 : while (1) {
        $4_1 = (HEAP32[($1_1 + 4 | 0) >> 2] | 0) & -8 | 0;
        $7_1 = $4_1 - $6_1 | 0;
        $8_1 = $7_1 >>> 0 < $5_1 >>> 0;
        $10_1 = $8_1 ? $1_1 : $3_1;
        $2_1 = HEAP32[($1_1 + 16 | 0) >> 2] | 0;
        if (!$2_1) {
         $2_1 = HEAP32[($1_1 + 20 | 0) >> 2] | 0
        }
        $1_1 = $4_1 >>> 0 < $6_1 >>> 0;
        $3_1 = $1_1 ? $3_1 : $10_1;
        $5_1 = $1_1 ? $5_1 : $8_1 ? $7_1 : $5_1;
        $1_1 = $2_1;
        if ($1_1) {
         continue label3
        }
        break label3;
       };
      }
      if (!$3_1) {
       break block1
      }
      $1_1 = HEAP32[1051576 >> 2] | 0;
      if ($6_1 >>> 0 <= $1_1 >>> 0 & $5_1 >>> 0 >= ($1_1 - $6_1 | 0) >>> 0 | 0) {
       break block1
      }
      $8_1 = HEAP32[($3_1 + 24 | 0) >> 2] | 0;
      block18 : {
       block17 : {
        $1_1 = HEAP32[($3_1 + 12 | 0) >> 2] | 0;
        if (($3_1 | 0) == ($1_1 | 0)) {
         $1_1 = HEAP32[($3_1 + 20 | 0) >> 2] | 0;
         $2_1 = HEAP32[($3_1 + ($1_1 ? 20 : 16) | 0) >> 2] | 0;
         if ($2_1) {
          break block17
         }
         $1_1 = 0;
         break block18;
        }
        $2_1 = HEAP32[($3_1 + 8 | 0) >> 2] | 0;
        HEAP32[($2_1 + 12 | 0) >> 2] = $1_1;
        HEAP32[($1_1 + 8 | 0) >> 2] = $2_1;
        break block18;
       }
       $4_1 = $1_1 ? $3_1 + 20 | 0 : $3_1 + 16 | 0;
       label4 : while (1) {
        $7_1 = $4_1;
        $1_1 = $2_1;
        $2_1 = HEAP32[($1_1 + 20 | 0) >> 2] | 0;
        $4_1 = $2_1 ? $1_1 + 20 | 0 : $1_1 + 16 | 0;
        $2_1 = HEAP32[($1_1 + ($2_1 ? 20 : 16) | 0) >> 2] | 0;
        if ($2_1) {
         continue label4
        }
        break label4;
       };
       HEAP32[$7_1 >> 2] = 0;
      }
      if (!$8_1) {
       break block19
      }
      $2_1 = ((HEAP32[($3_1 + 28 | 0) >> 2] | 0) << 2 | 0) + 1051160 | 0;
      if (($3_1 | 0) != (HEAP32[$2_1 >> 2] | 0 | 0)) {
       HEAP32[($8_1 + ((HEAP32[($8_1 + 16 | 0) >> 2] | 0 | 0) == ($3_1 | 0) ? 16 : 20) | 0) >> 2] = $1_1;
       if (!$1_1) {
        break block19
       }
       break block20;
      }
      HEAP32[$2_1 >> 2] = $1_1;
      if ($1_1) {
       break block20
      }
      (wasm2js_i32$0 = 1051572, wasm2js_i32$1 = (HEAP32[1051572 >> 2] | 0) & (__wasm_rotl_i32(-2 | 0, HEAP32[($3_1 + 28 | 0) >> 2] | 0 | 0) | 0) | 0), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
      break block19;
     }
     block23 : {
      block31 : {
       block30 : {
        block29 : {
         block24 : {
          $2_1 = HEAP32[1051576 >> 2] | 0;
          if ($6_1 >>> 0 > $2_1 >>> 0) {
           $1_1 = HEAP32[1051580 >> 2] | 0;
           if ($6_1 >>> 0 >= $1_1 >>> 0) {
            $3_1 = ($6_1 + 65583 | 0) & -65536 | 0;
            $1_1 = __wasm_memory_grow($3_1 >>> 16 | 0 | 0);
            $2_1 = $9_1 + 4 | 0;
            HEAP32[($2_1 + 8 | 0) >> 2] = 0;
            $580 = $3_1 & -65536 | 0;
            $3_1 = ($1_1 | 0) == (-1 | 0);
            HEAP32[($2_1 + 4 | 0) >> 2] = $3_1 ? 0 : $580;
            HEAP32[$2_1 >> 2] = $3_1 ? 0 : $1_1 << 16 | 0;
            $2_1 = HEAP32[($9_1 + 4 | 0) >> 2] | 0;
            $19_1 = 0;
            if (!$2_1) {
             break block
            }
            $7_1 = HEAP32[($9_1 + 12 | 0) >> 2] | 0;
            $5_1 = HEAP32[($9_1 + 8 | 0) >> 2] | 0;
            $1_1 = $5_1 + (HEAP32[1051592 >> 2] | 0) | 0;
            HEAP32[1051592 >> 2] = $1_1;
            $3_1 = HEAP32[1051596 >> 2] | 0;
            HEAP32[1051596 >> 2] = $1_1 >>> 0 < $3_1 >>> 0 ? $3_1 : $1_1;
            block22 : {
             block21 : {
              $3_1 = HEAP32[1051588 >> 2] | 0;
              if ($3_1) {
               $1_1 = 1051288;
               label5 : while (1) {
                $4_1 = HEAP32[$1_1 >> 2] | 0;
                $8_1 = HEAP32[($1_1 + 4 | 0) >> 2] | 0;
                if (($2_1 | 0) == ($4_1 + $8_1 | 0 | 0)) {
                 break block21
                }
                $1_1 = HEAP32[($1_1 + 8 | 0) >> 2] | 0;
                if ($1_1) {
                 continue label5
                }
                break label5;
               };
               break block22;
              }
              $1_1 = HEAP32[1051604 >> 2] | 0;
              if (!($1_1 >>> 0 <= $2_1 >>> 0 ? $1_1 : 0)) {
               HEAP32[1051604 >> 2] = $2_1
              }
              HEAP32[1051608 >> 2] = 4095;
              HEAP32[1051300 >> 2] = $7_1;
              HEAP32[1051292 >> 2] = $5_1;
              HEAP32[1051288 >> 2] = $2_1;
              HEAP32[1051316 >> 2] = 1051304;
              HEAP32[1051324 >> 2] = 1051312;
              HEAP32[1051312 >> 2] = 1051304;
              HEAP32[1051332 >> 2] = 1051320;
              HEAP32[1051320 >> 2] = 1051312;
              HEAP32[1051340 >> 2] = 1051328;
              HEAP32[1051328 >> 2] = 1051320;
              HEAP32[1051348 >> 2] = 1051336;
              HEAP32[1051336 >> 2] = 1051328;
              HEAP32[1051356 >> 2] = 1051344;
              HEAP32[1051344 >> 2] = 1051336;
              HEAP32[1051364 >> 2] = 1051352;
              HEAP32[1051352 >> 2] = 1051344;
              HEAP32[1051372 >> 2] = 1051360;
              HEAP32[1051360 >> 2] = 1051352;
              HEAP32[1051380 >> 2] = 1051368;
              HEAP32[1051368 >> 2] = 1051360;
              HEAP32[1051376 >> 2] = 1051368;
              HEAP32[1051388 >> 2] = 1051376;
              HEAP32[1051384 >> 2] = 1051376;
              HEAP32[1051396 >> 2] = 1051384;
              HEAP32[1051392 >> 2] = 1051384;
              HEAP32[1051404 >> 2] = 1051392;
              HEAP32[1051400 >> 2] = 1051392;
              HEAP32[1051412 >> 2] = 1051400;
              HEAP32[1051408 >> 2] = 1051400;
              HEAP32[1051420 >> 2] = 1051408;
              HEAP32[1051416 >> 2] = 1051408;
              HEAP32[1051428 >> 2] = 1051416;
              HEAP32[1051424 >> 2] = 1051416;
              HEAP32[1051436 >> 2] = 1051424;
              HEAP32[1051432 >> 2] = 1051424;
              HEAP32[1051444 >> 2] = 1051432;
              HEAP32[1051452 >> 2] = 1051440;
              HEAP32[1051440 >> 2] = 1051432;
              HEAP32[1051460 >> 2] = 1051448;
              HEAP32[1051448 >> 2] = 1051440;
              HEAP32[1051468 >> 2] = 1051456;
              HEAP32[1051456 >> 2] = 1051448;
              HEAP32[1051476 >> 2] = 1051464;
              HEAP32[1051464 >> 2] = 1051456;
              HEAP32[1051484 >> 2] = 1051472;
              HEAP32[1051472 >> 2] = 1051464;
              HEAP32[1051492 >> 2] = 1051480;
              HEAP32[1051480 >> 2] = 1051472;
              HEAP32[1051500 >> 2] = 1051488;
              HEAP32[1051488 >> 2] = 1051480;
              HEAP32[1051508 >> 2] = 1051496;
              HEAP32[1051496 >> 2] = 1051488;
              HEAP32[1051516 >> 2] = 1051504;
              HEAP32[1051504 >> 2] = 1051496;
              HEAP32[1051524 >> 2] = 1051512;
              HEAP32[1051512 >> 2] = 1051504;
              HEAP32[1051532 >> 2] = 1051520;
              HEAP32[1051520 >> 2] = 1051512;
              HEAP32[1051540 >> 2] = 1051528;
              HEAP32[1051528 >> 2] = 1051520;
              HEAP32[1051548 >> 2] = 1051536;
              HEAP32[1051536 >> 2] = 1051528;
              HEAP32[1051556 >> 2] = 1051544;
              HEAP32[1051544 >> 2] = 1051536;
              HEAP32[1051564 >> 2] = 1051552;
              HEAP32[1051552 >> 2] = 1051544;
              $1_1 = ($2_1 + 15 | 0) & -8 | 0;
              $3_1 = $1_1 - 8 | 0;
              HEAP32[1051588 >> 2] = $3_1;
              HEAP32[1051560 >> 2] = 1051552;
              $4_1 = $5_1 - 40 | 0;
              $1_1 = ($4_1 + ($2_1 - $1_1 | 0) | 0) + 8 | 0;
              HEAP32[1051580 >> 2] = $1_1;
              HEAP32[($3_1 + 4 | 0) >> 2] = $1_1 | 1 | 0;
              HEAP32[(($2_1 + $4_1 | 0) + 4 | 0) >> 2] = 40;
              HEAP32[1051600 >> 2] = 2097152;
              break block23;
             }
             if ($3_1 >>> 0 < $4_1 >>> 0 | $2_1 >>> 0 <= $3_1 >>> 0 | 0) {
              break block22
             }
             $4_1 = HEAP32[($1_1 + 12 | 0) >> 2] | 0;
             if ($4_1 & 1 | 0) {
              break block22
             }
             if (($4_1 >>> 1 | 0 | 0) == ($7_1 | 0)) {
              break block24
             }
            }
            $1_1 = HEAP32[1051604 >> 2] | 0;
            HEAP32[1051604 >> 2] = $1_1 >>> 0 < $2_1 >>> 0 ? $1_1 : $2_1;
            $4_1 = $2_1 + $5_1 | 0;
            $1_1 = 1051288;
            block26 : {
             block25 : {
              label6 : while (1) {
               $8_1 = HEAP32[$1_1 >> 2] | 0;
               if (($4_1 | 0) != ($8_1 | 0)) {
                $1_1 = HEAP32[($1_1 + 8 | 0) >> 2] | 0;
                if ($1_1) {
                 continue label6
                }
                break block25;
               }
               break label6;
              };
              $4_1 = HEAP32[($1_1 + 12 | 0) >> 2] | 0;
              if ($4_1 & 1 | 0) {
               break block25
              }
              if (($4_1 >>> 1 | 0 | 0) == ($7_1 | 0)) {
               break block26
              }
             }
             $1_1 = 1051288;
             label7 : while (1) {
              block27 : {
               $4_1 = HEAP32[$1_1 >> 2] | 0;
               if ($3_1 >>> 0 >= $4_1 >>> 0) {
                $8_1 = $4_1 + (HEAP32[($1_1 + 4 | 0) >> 2] | 0) | 0;
                if ($3_1 >>> 0 < $8_1 >>> 0) {
                 break block27
                }
               }
               $1_1 = HEAP32[($1_1 + 8 | 0) >> 2] | 0;
               continue label7;
              }
              break label7;
             };
             $1_1 = ($2_1 + 15 | 0) & -8 | 0;
             $4_1 = $1_1 - 8 | 0;
             HEAP32[1051588 >> 2] = $4_1;
             $10_1 = $5_1 - 40 | 0;
             $1_1 = ($10_1 + ($2_1 - $1_1 | 0) | 0) + 8 | 0;
             HEAP32[1051580 >> 2] = $1_1;
             HEAP32[($4_1 + 4 | 0) >> 2] = $1_1 | 1 | 0;
             HEAP32[(($2_1 + $10_1 | 0) + 4 | 0) >> 2] = 40;
             HEAP32[1051600 >> 2] = 2097152;
             $1_1 = (($8_1 - 32 | 0) & -8 | 0) - 8 | 0;
             $4_1 = $1_1 >>> 0 < ($3_1 + 16 | 0) >>> 0 ? $3_1 : $1_1;
             HEAP32[($4_1 + 4 | 0) >> 2] = 27;
             i64toi32_i32$2 = 1051288;
             i64toi32_i32$0 = HEAP32[i64toi32_i32$2 >> 2] | 0;
             i64toi32_i32$1 = HEAP32[(i64toi32_i32$2 + 4 | 0) >> 2] | 0;
             $11_1 = i64toi32_i32$0;
             $11$hi = i64toi32_i32$1;
             i64toi32_i32$2 = 1051296;
             i64toi32_i32$1 = HEAP32[i64toi32_i32$2 >> 2] | 0;
             i64toi32_i32$0 = HEAP32[(i64toi32_i32$2 + 4 | 0) >> 2] | 0;
             $747 = i64toi32_i32$1;
             i64toi32_i32$1 = $4_1 + 16 | 0;
             HEAP32[i64toi32_i32$1 >> 2] = $747;
             HEAP32[(i64toi32_i32$1 + 4 | 0) >> 2] = i64toi32_i32$0;
             i64toi32_i32$0 = $11$hi;
             i64toi32_i32$1 = $4_1;
             HEAP32[($4_1 + 8 | 0) >> 2] = $11_1;
             HEAP32[($4_1 + 12 | 0) >> 2] = i64toi32_i32$0;
             HEAP32[1051300 >> 2] = $7_1;
             HEAP32[1051292 >> 2] = $5_1;
             HEAP32[1051288 >> 2] = $2_1;
             HEAP32[1051296 >> 2] = $4_1 + 8 | 0;
             $1_1 = $4_1 + 28 | 0;
             label8 : while (1) {
              HEAP32[$1_1 >> 2] = 7;
              $1_1 = $1_1 + 4 | 0;
              if ($1_1 >>> 0 < $8_1 >>> 0) {
               continue label8
              }
              break label8;
             };
             if (($3_1 | 0) == ($4_1 | 0)) {
              break block23
             }
             HEAP32[($4_1 + 4 | 0) >> 2] = (HEAP32[($4_1 + 4 | 0) >> 2] | 0) & -2 | 0;
             $1_1 = $4_1 - $3_1 | 0;
             HEAP32[($3_1 + 4 | 0) >> 2] = $1_1 | 1 | 0;
             HEAP32[$4_1 >> 2] = $1_1;
             if ($1_1 >>> 0 >= 256 >>> 0) {
              $18($3_1 | 0, $1_1 | 0);
              break block23;
             }
             $2_1 = ($1_1 & 248 | 0) + 1051304 | 0;
             block28 : {
              $4_1 = HEAP32[1051568 >> 2] | 0;
              $1_1 = 1 << ($1_1 >>> 3 | 0) | 0;
              if (!($4_1 & $1_1 | 0)) {
               HEAP32[1051568 >> 2] = $1_1 | $4_1 | 0;
               $797 = $2_1;
               break block28;
              }
              $797 = HEAP32[($2_1 + 8 | 0) >> 2] | 0;
             }
             $1_1 = $797;
             HEAP32[($2_1 + 8 | 0) >> 2] = $3_1;
             HEAP32[($1_1 + 12 | 0) >> 2] = $3_1;
             HEAP32[($3_1 + 12 | 0) >> 2] = $2_1;
             HEAP32[($3_1 + 8 | 0) >> 2] = $1_1;
             break block23;
            }
            HEAP32[$1_1 >> 2] = $2_1;
            HEAP32[($1_1 + 4 | 0) >> 2] = (HEAP32[($1_1 + 4 | 0) >> 2] | 0) + $5_1 | 0;
            $3_1 = (($2_1 + 15 | 0) & -8 | 0) - 8 | 0;
            HEAP32[($3_1 + 4 | 0) >> 2] = $6_1 | 3 | 0;
            $5_1 = (($8_1 + 15 | 0) & -8 | 0) - 8 | 0;
            $1_1 = $3_1 + $6_1 | 0;
            $6_1 = $5_1 - $1_1 | 0;
            if (($5_1 | 0) == (HEAP32[1051588 >> 2] | 0 | 0)) {
             break block29
            }
            if (($5_1 | 0) == (HEAP32[1051584 >> 2] | 0 | 0)) {
             break block30
            }
            $2_1 = HEAP32[($5_1 + 4 | 0) >> 2] | 0;
            if (($2_1 & 3 | 0 | 0) == (1 | 0)) {
             $2_1 = $2_1 & -8 | 0;
             $15($5_1 | 0, $2_1 | 0);
             $6_1 = $2_1 + $6_1 | 0;
             $5_1 = $2_1 + $5_1 | 0;
             $2_1 = HEAP32[($5_1 + 4 | 0) >> 2] | 0;
            }
            HEAP32[($5_1 + 4 | 0) >> 2] = $2_1 & -2 | 0;
            HEAP32[($1_1 + 4 | 0) >> 2] = $6_1 | 1 | 0;
            HEAP32[($1_1 + $6_1 | 0) >> 2] = $6_1;
            if ($6_1 >>> 0 >= 256 >>> 0) {
             $18($1_1 | 0, $6_1 | 0);
             break block31;
            }
            $2_1 = ($6_1 & 248 | 0) + 1051304 | 0;
            block32 : {
             $4_1 = HEAP32[1051568 >> 2] | 0;
             $5_1 = 1 << ($6_1 >>> 3 | 0) | 0;
             if (!($4_1 & $5_1 | 0)) {
              HEAP32[1051568 >> 2] = $4_1 | $5_1 | 0;
              $885 = $2_1;
              break block32;
             }
             $885 = HEAP32[($2_1 + 8 | 0) >> 2] | 0;
            }
            $4_1 = $885;
            HEAP32[($2_1 + 8 | 0) >> 2] = $1_1;
            HEAP32[($4_1 + 12 | 0) >> 2] = $1_1;
            HEAP32[($1_1 + 12 | 0) >> 2] = $2_1;
            HEAP32[($1_1 + 8 | 0) >> 2] = $4_1;
            break block31;
           }
           $2_1 = $1_1 - $6_1 | 0;
           HEAP32[1051580 >> 2] = $2_1;
           $1_1 = HEAP32[1051588 >> 2] | 0;
           $3_1 = $1_1 + $6_1 | 0;
           HEAP32[1051588 >> 2] = $3_1;
           HEAP32[($3_1 + 4 | 0) >> 2] = $2_1 | 1 | 0;
           HEAP32[($1_1 + 4 | 0) >> 2] = $6_1 | 3 | 0;
           $19_1 = $1_1 + 8 | 0;
           break block;
          }
          $1_1 = HEAP32[1051584 >> 2] | 0;
          block33 : {
           $3_1 = $2_1 - $6_1 | 0;
           if ($3_1 >>> 0 <= 15 >>> 0) {
            HEAP32[1051584 >> 2] = 0;
            HEAP32[1051576 >> 2] = 0;
            HEAP32[($1_1 + 4 | 0) >> 2] = $2_1 | 3 | 0;
            $2_1 = $1_1 + $2_1 | 0;
            HEAP32[($2_1 + 4 | 0) >> 2] = HEAP32[($2_1 + 4 | 0) >> 2] | 0 | 1 | 0;
            break block33;
           }
           HEAP32[1051576 >> 2] = $3_1;
           $4_1 = $1_1 + $6_1 | 0;
           HEAP32[1051584 >> 2] = $4_1;
           HEAP32[($4_1 + 4 | 0) >> 2] = $3_1 | 1 | 0;
           HEAP32[($1_1 + $2_1 | 0) >> 2] = $3_1;
           HEAP32[($1_1 + 4 | 0) >> 2] = $6_1 | 3 | 0;
          }
          $19_1 = $1_1 + 8 | 0;
          break block;
         }
         HEAP32[($1_1 + 4 | 0) >> 2] = $5_1 + $8_1 | 0;
         $1_1 = HEAP32[1051588 >> 2] | 0;
         $2_1 = ($1_1 + 15 | 0) & -8 | 0;
         $3_1 = $2_1 - 8 | 0;
         HEAP32[1051588 >> 2] = $3_1;
         $4_1 = (HEAP32[1051580 >> 2] | 0) + $5_1 | 0;
         $2_1 = ($4_1 + ($1_1 - $2_1 | 0) | 0) + 8 | 0;
         HEAP32[1051580 >> 2] = $2_1;
         HEAP32[($3_1 + 4 | 0) >> 2] = $2_1 | 1 | 0;
         HEAP32[(($1_1 + $4_1 | 0) + 4 | 0) >> 2] = 40;
         HEAP32[1051600 >> 2] = 2097152;
         break block23;
        }
        HEAP32[1051588 >> 2] = $1_1;
        $2_1 = (HEAP32[1051580 >> 2] | 0) + $6_1 | 0;
        HEAP32[1051580 >> 2] = $2_1;
        HEAP32[($1_1 + 4 | 0) >> 2] = $2_1 | 1 | 0;
        break block31;
       }
       HEAP32[1051584 >> 2] = $1_1;
       $2_1 = (HEAP32[1051576 >> 2] | 0) + $6_1 | 0;
       HEAP32[1051576 >> 2] = $2_1;
       HEAP32[($1_1 + 4 | 0) >> 2] = $2_1 | 1 | 0;
       HEAP32[($1_1 + $2_1 | 0) >> 2] = $2_1;
      }
      $19_1 = $3_1 + 8 | 0;
      break block;
     }
     $1_1 = HEAP32[1051580 >> 2] | 0;
     $19_1 = 0;
     if ($1_1 >>> 0 <= $6_1 >>> 0) {
      break block
     }
     $2_1 = $1_1 - $6_1 | 0;
     HEAP32[1051580 >> 2] = $2_1;
     $1_1 = HEAP32[1051588 >> 2] | 0;
     $3_1 = $1_1 + $6_1 | 0;
     HEAP32[1051588 >> 2] = $3_1;
     HEAP32[($3_1 + 4 | 0) >> 2] = $2_1 | 1 | 0;
     HEAP32[($1_1 + 4 | 0) >> 2] = $6_1 | 3 | 0;
     $19_1 = $1_1 + 8 | 0;
     break block;
    }
    HEAP32[($1_1 + 24 | 0) >> 2] = $8_1;
    $2_1 = HEAP32[($3_1 + 16 | 0) >> 2] | 0;
    if ($2_1) {
     HEAP32[($1_1 + 16 | 0) >> 2] = $2_1;
     HEAP32[($2_1 + 24 | 0) >> 2] = $1_1;
    }
    $2_1 = HEAP32[($3_1 + 20 | 0) >> 2] | 0;
    if (!$2_1) {
     break block19
    }
    HEAP32[($1_1 + 20 | 0) >> 2] = $2_1;
    HEAP32[($2_1 + 24 | 0) >> 2] = $1_1;
   }
   block34 : {
    if ($5_1 >>> 0 >= 16 >>> 0) {
     HEAP32[($3_1 + 4 | 0) >> 2] = $6_1 | 3 | 0;
     $1_1 = $3_1 + $6_1 | 0;
     HEAP32[($1_1 + 4 | 0) >> 2] = $5_1 | 1 | 0;
     HEAP32[($1_1 + $5_1 | 0) >> 2] = $5_1;
     if ($5_1 >>> 0 >= 256 >>> 0) {
      $18($1_1 | 0, $5_1 | 0);
      break block34;
     }
     $2_1 = ($5_1 & 248 | 0) + 1051304 | 0;
     block35 : {
      $4_1 = HEAP32[1051568 >> 2] | 0;
      $5_1 = 1 << ($5_1 >>> 3 | 0) | 0;
      if (!($4_1 & $5_1 | 0)) {
       HEAP32[1051568 >> 2] = $4_1 | $5_1 | 0;
       $1069 = $2_1;
       break block35;
      }
      $1069 = HEAP32[($2_1 + 8 | 0) >> 2] | 0;
     }
     $4_1 = $1069;
     HEAP32[($2_1 + 8 | 0) >> 2] = $1_1;
     HEAP32[($4_1 + 12 | 0) >> 2] = $1_1;
     HEAP32[($1_1 + 12 | 0) >> 2] = $2_1;
     HEAP32[($1_1 + 8 | 0) >> 2] = $4_1;
     break block34;
    }
    $1_1 = $5_1 + $6_1 | 0;
    HEAP32[($3_1 + 4 | 0) >> 2] = $1_1 | 3 | 0;
    $1_1 = $1_1 + $3_1 | 0;
    HEAP32[($1_1 + 4 | 0) >> 2] = HEAP32[($1_1 + 4 | 0) >> 2] | 0 | 1 | 0;
   }
   $19_1 = $3_1 + 8 | 0;
  }
  global$0 = $9_1 + 16 | 0;
  return $19_1 | 0;
 }
 
 function $1($0_1) {
  $0_1 = $0_1 | 0;
  var $1_1 = 0, $2_1 = 0, $3_1 = 0, i64toi32_i32$0 = 0, i64toi32_i32$1 = 0, $4_1 = 0, $5_1 = 0, $6_1 = 0, $29_1 = 0, $30_1 = 0, $31_1 = 0, $32_1 = 0, $33_1 = 0, $361 = 0, $393 = 0, $426 = 0, $459 = 0, $492 = 0, $517 = 0, $549 = 0, $582 = 0, $615 = 0, $648 = 0, $66_1 = 0, $92 = 0, $142 = 0, $168 = 0, $218 = 0, $244 = 0, $294 = 0, $320 = 0, $704 = 0, $724 = 0;
  $1_1 = global$0 - 176 | 0;
  global$0 = $1_1;
  $27($1_1 + 8 | 0 | 0);
  $14($1_1 + 20 | 0 | 0);
  $2_1 = $1_1 + 116 | 0;
  $19($2_1 | 0, 1049140 | 0, 20 | 0);
  HEAP32[($1_1 + 152 | 0) >> 2] = 1049024;
  i64toi32_i32$1 = $1_1;
  i64toi32_i32$0 = 0;
  HEAP32[($1_1 + 164 | 0) >> 2] = 1;
  HEAP32[($1_1 + 168 | 0) >> 2] = i64toi32_i32$0;
  HEAP32[($1_1 + 144 | 0) >> 2] = 1;
  HEAP32[($1_1 + 160 | 0) >> 2] = $1_1 + 140 | 0;
  HEAP32[($1_1 + 140 | 0) >> 2] = $2_1;
  HEAP32[($1_1 + 156 | 0) >> 2] = 2;
  $2_1 = $1_1 + 152 | 0;
  $13($1_1 + 128 | 0 | 0, $2_1 | 0);
  $19($2_1 | 0, 1048972 | 0, 27 | 0);
  block1 : {
   block : {
    if ((HEAP32[($1_1 + 160 | 0) >> 2] | 0 | 0) == (2 | 0)) {
     $29_1 = HEAP32[($1_1 + 156 | 0) >> 2] | 0;
     if ((HEAPU8[$29_1 >> 0] | 0 | ((HEAPU8[($29_1 + 1 | 0) >> 0] | 0) << 8 | 0) | 0 | 0) == (12406 | 0)) {
      break block
     }
    }
    $48($1_1 + 152 | 0 | 0);
    break block1;
   }
   $2_1 = $1_1 + 152 | 0;
   $48($2_1 | 0);
   HEAP32[($1_1 + 156 | 0) >> 2] = 2;
   HEAP32[($1_1 + 152 | 0) >> 2] = 1049168;
   i64toi32_i32$1 = $1_1;
   i64toi32_i32$0 = 0;
   HEAP32[($1_1 + 164 | 0) >> 2] = 1;
   HEAP32[($1_1 + 168 | 0) >> 2] = i64toi32_i32$0;
   HEAP32[($1_1 + 100 | 0) >> 2] = 1;
   HEAP32[($1_1 + 160 | 0) >> 2] = $1_1 + 96 | 0;
   HEAP32[($1_1 + 96 | 0) >> 2] = $1_1 + 116 | 0;
   $13($1_1 + 140 | 0 | 0, $2_1 | 0);
   $48($1_1 + 128 | 0 | 0);
   HEAP32[($1_1 + 136 | 0) >> 2] = HEAP32[($1_1 + 148 | 0) >> 2] | 0;
   i64toi32_i32$0 = HEAP32[($1_1 + 140 | 0) >> 2] | 0;
   i64toi32_i32$1 = HEAP32[($1_1 + 144 | 0) >> 2] | 0;
   $66_1 = i64toi32_i32$0;
   i64toi32_i32$0 = $1_1;
   HEAP32[($1_1 + 128 | 0) >> 2] = $66_1;
   HEAP32[($1_1 + 132 | 0) >> 2] = i64toi32_i32$1;
  }
  HEAP32[($1_1 + 156 | 0) >> 2] = 1;
  HEAP32[($1_1 + 152 | 0) >> 2] = 1049196;
  i64toi32_i32$0 = $1_1;
  i64toi32_i32$1 = 0;
  HEAP32[($1_1 + 164 | 0) >> 2] = 1;
  HEAP32[($1_1 + 168 | 0) >> 2] = i64toi32_i32$1;
  HEAP32[($1_1 + 100 | 0) >> 2] = 1;
  HEAP32[($1_1 + 160 | 0) >> 2] = $1_1 + 96 | 0;
  $5_1 = $1_1 + 128 | 0;
  HEAP32[($1_1 + 96 | 0) >> 2] = $5_1;
  $2_1 = $1_1 + 140 | 0;
  $3_1 = $1_1 + 152 | 0;
  $13($2_1 | 0, $3_1 | 0);
  $48($2_1 | 0);
  HEAP32[($1_1 + 40 | 0) >> 2] = HEAP32[($1_1 + 136 | 0) >> 2] | 0;
  i64toi32_i32$1 = HEAP32[($1_1 + 128 | 0) >> 2] | 0;
  i64toi32_i32$0 = HEAP32[($1_1 + 132 | 0) >> 2] | 0;
  $92 = i64toi32_i32$1;
  i64toi32_i32$1 = $1_1;
  HEAP32[($1_1 + 32 | 0) >> 2] = $92;
  HEAP32[($1_1 + 36 | 0) >> 2] = i64toi32_i32$0;
  $4_1 = $1_1 + 116 | 0;
  $48($4_1 | 0);
  $19($4_1 | 0, 1049204 | 0, 24 | 0);
  HEAP32[($1_1 + 152 | 0) >> 2] = 1049024;
  i64toi32_i32$1 = $1_1;
  i64toi32_i32$0 = 0;
  HEAP32[($1_1 + 164 | 0) >> 2] = 1;
  HEAP32[($1_1 + 168 | 0) >> 2] = i64toi32_i32$0;
  HEAP32[($1_1 + 144 | 0) >> 2] = 1;
  HEAP32[($1_1 + 160 | 0) >> 2] = $2_1;
  HEAP32[($1_1 + 140 | 0) >> 2] = $4_1;
  HEAP32[($1_1 + 156 | 0) >> 2] = 2;
  $13($5_1 | 0, $3_1 | 0);
  $19($3_1 | 0, 1048972 | 0, 27 | 0);
  block3 : {
   block2 : {
    if ((HEAP32[($1_1 + 160 | 0) >> 2] | 0 | 0) == (2 | 0)) {
     $30_1 = HEAP32[($1_1 + 156 | 0) >> 2] | 0;
     if ((HEAPU8[$30_1 >> 0] | 0 | ((HEAPU8[($30_1 + 1 | 0) >> 0] | 0) << 8 | 0) | 0 | 0) == (12406 | 0)) {
      break block2
     }
    }
    $48($1_1 + 152 | 0 | 0);
    break block3;
   }
   $2_1 = $1_1 + 152 | 0;
   $48($2_1 | 0);
   HEAP32[($1_1 + 156 | 0) >> 2] = 2;
   HEAP32[($1_1 + 152 | 0) >> 2] = 1049240;
   i64toi32_i32$1 = $1_1;
   i64toi32_i32$0 = 0;
   HEAP32[($1_1 + 164 | 0) >> 2] = 1;
   HEAP32[($1_1 + 168 | 0) >> 2] = i64toi32_i32$0;
   HEAP32[($1_1 + 100 | 0) >> 2] = 1;
   HEAP32[($1_1 + 160 | 0) >> 2] = $1_1 + 96 | 0;
   HEAP32[($1_1 + 96 | 0) >> 2] = $1_1 + 116 | 0;
   $13($1_1 + 140 | 0 | 0, $2_1 | 0);
   $48($1_1 + 128 | 0 | 0);
   HEAP32[($1_1 + 136 | 0) >> 2] = HEAP32[($1_1 + 148 | 0) >> 2] | 0;
   i64toi32_i32$0 = HEAP32[($1_1 + 140 | 0) >> 2] | 0;
   i64toi32_i32$1 = HEAP32[($1_1 + 144 | 0) >> 2] | 0;
   $142 = i64toi32_i32$0;
   i64toi32_i32$0 = $1_1;
   HEAP32[($1_1 + 128 | 0) >> 2] = $142;
   HEAP32[($1_1 + 132 | 0) >> 2] = i64toi32_i32$1;
  }
  HEAP32[($1_1 + 156 | 0) >> 2] = 1;
  HEAP32[($1_1 + 152 | 0) >> 2] = 1049272;
  i64toi32_i32$0 = $1_1;
  i64toi32_i32$1 = 0;
  HEAP32[($1_1 + 164 | 0) >> 2] = 1;
  HEAP32[($1_1 + 168 | 0) >> 2] = i64toi32_i32$1;
  HEAP32[($1_1 + 100 | 0) >> 2] = 1;
  HEAP32[($1_1 + 160 | 0) >> 2] = $1_1 + 96 | 0;
  $5_1 = $1_1 + 128 | 0;
  HEAP32[($1_1 + 96 | 0) >> 2] = $5_1;
  $2_1 = $1_1 + 140 | 0;
  $3_1 = $1_1 + 152 | 0;
  $13($2_1 | 0, $3_1 | 0);
  $48($2_1 | 0);
  HEAP32[($1_1 + 56 | 0) >> 2] = HEAP32[($1_1 + 136 | 0) >> 2] | 0;
  i64toi32_i32$1 = HEAP32[($1_1 + 128 | 0) >> 2] | 0;
  i64toi32_i32$0 = HEAP32[($1_1 + 132 | 0) >> 2] | 0;
  $168 = i64toi32_i32$1;
  i64toi32_i32$1 = $1_1;
  HEAP32[($1_1 + 48 | 0) >> 2] = $168;
  HEAP32[($1_1 + 52 | 0) >> 2] = i64toi32_i32$0;
  $4_1 = $1_1 + 116 | 0;
  $48($4_1 | 0);
  $19($4_1 | 0, 1049280 | 0, 25 | 0);
  HEAP32[($1_1 + 152 | 0) >> 2] = 1049024;
  i64toi32_i32$1 = $1_1;
  i64toi32_i32$0 = 0;
  HEAP32[($1_1 + 164 | 0) >> 2] = 1;
  HEAP32[($1_1 + 168 | 0) >> 2] = i64toi32_i32$0;
  HEAP32[($1_1 + 144 | 0) >> 2] = 1;
  HEAP32[($1_1 + 160 | 0) >> 2] = $2_1;
  HEAP32[($1_1 + 140 | 0) >> 2] = $4_1;
  HEAP32[($1_1 + 156 | 0) >> 2] = 2;
  $13($5_1 | 0, $3_1 | 0);
  $19($3_1 | 0, 1048972 | 0, 27 | 0);
  block5 : {
   block4 : {
    if ((HEAP32[($1_1 + 160 | 0) >> 2] | 0 | 0) == (2 | 0)) {
     $31_1 = HEAP32[($1_1 + 156 | 0) >> 2] | 0;
     if ((HEAPU8[$31_1 >> 0] | 0 | ((HEAPU8[($31_1 + 1 | 0) >> 0] | 0) << 8 | 0) | 0 | 0) == (12406 | 0)) {
      break block4
     }
    }
    $48($1_1 + 152 | 0 | 0);
    break block5;
   }
   $2_1 = $1_1 + 152 | 0;
   $48($2_1 | 0);
   HEAP32[($1_1 + 156 | 0) >> 2] = 2;
   HEAP32[($1_1 + 152 | 0) >> 2] = 1049312;
   i64toi32_i32$1 = $1_1;
   i64toi32_i32$0 = 0;
   HEAP32[($1_1 + 164 | 0) >> 2] = 1;
   HEAP32[($1_1 + 168 | 0) >> 2] = i64toi32_i32$0;
   HEAP32[($1_1 + 100 | 0) >> 2] = 1;
   HEAP32[($1_1 + 160 | 0) >> 2] = $1_1 + 96 | 0;
   HEAP32[($1_1 + 96 | 0) >> 2] = $1_1 + 116 | 0;
   $13($1_1 + 140 | 0 | 0, $2_1 | 0);
   $48($1_1 + 128 | 0 | 0);
   HEAP32[($1_1 + 136 | 0) >> 2] = HEAP32[($1_1 + 148 | 0) >> 2] | 0;
   i64toi32_i32$0 = HEAP32[($1_1 + 140 | 0) >> 2] | 0;
   i64toi32_i32$1 = HEAP32[($1_1 + 144 | 0) >> 2] | 0;
   $218 = i64toi32_i32$0;
   i64toi32_i32$0 = $1_1;
   HEAP32[($1_1 + 128 | 0) >> 2] = $218;
   HEAP32[($1_1 + 132 | 0) >> 2] = i64toi32_i32$1;
  }
  HEAP32[($1_1 + 156 | 0) >> 2] = 1;
  HEAP32[($1_1 + 152 | 0) >> 2] = 1049340;
  i64toi32_i32$0 = $1_1;
  i64toi32_i32$1 = 0;
  HEAP32[($1_1 + 164 | 0) >> 2] = 1;
  HEAP32[($1_1 + 168 | 0) >> 2] = i64toi32_i32$1;
  HEAP32[($1_1 + 100 | 0) >> 2] = 1;
  HEAP32[($1_1 + 160 | 0) >> 2] = $1_1 + 96 | 0;
  $5_1 = $1_1 + 128 | 0;
  HEAP32[($1_1 + 96 | 0) >> 2] = $5_1;
  $2_1 = $1_1 + 140 | 0;
  $3_1 = $1_1 + 152 | 0;
  $13($2_1 | 0, $3_1 | 0);
  $48($2_1 | 0);
  HEAP32[($1_1 + 72 | 0) >> 2] = HEAP32[($1_1 + 136 | 0) >> 2] | 0;
  i64toi32_i32$1 = HEAP32[($1_1 + 128 | 0) >> 2] | 0;
  i64toi32_i32$0 = HEAP32[($1_1 + 132 | 0) >> 2] | 0;
  $244 = i64toi32_i32$1;
  i64toi32_i32$1 = $1_1;
  HEAP32[($1_1 + 64 | 0) >> 2] = $244;
  HEAP32[($1_1 + 68 | 0) >> 2] = i64toi32_i32$0;
  $4_1 = $1_1 + 116 | 0;
  $48($4_1 | 0);
  $19($4_1 | 0, 1049348 | 0, 25 | 0);
  HEAP32[($1_1 + 152 | 0) >> 2] = 1049024;
  i64toi32_i32$1 = $1_1;
  i64toi32_i32$0 = 0;
  HEAP32[($1_1 + 164 | 0) >> 2] = 1;
  HEAP32[($1_1 + 168 | 0) >> 2] = i64toi32_i32$0;
  HEAP32[($1_1 + 144 | 0) >> 2] = 1;
  HEAP32[($1_1 + 160 | 0) >> 2] = $2_1;
  HEAP32[($1_1 + 140 | 0) >> 2] = $4_1;
  HEAP32[($1_1 + 156 | 0) >> 2] = 2;
  $13($5_1 | 0, $3_1 | 0);
  $19($3_1 | 0, 1048972 | 0, 27 | 0);
  block7 : {
   block6 : {
    if ((HEAP32[($1_1 + 160 | 0) >> 2] | 0 | 0) == (2 | 0)) {
     $32_1 = HEAP32[($1_1 + 156 | 0) >> 2] | 0;
     if ((HEAPU8[$32_1 >> 0] | 0 | ((HEAPU8[($32_1 + 1 | 0) >> 0] | 0) << 8 | 0) | 0 | 0) == (12406 | 0)) {
      break block6
     }
    }
    $48($1_1 + 152 | 0 | 0);
    break block7;
   }
   $2_1 = $1_1 + 152 | 0;
   $48($2_1 | 0);
   HEAP32[($1_1 + 156 | 0) >> 2] = 2;
   HEAP32[($1_1 + 152 | 0) >> 2] = 1049380;
   i64toi32_i32$1 = $1_1;
   i64toi32_i32$0 = 0;
   HEAP32[($1_1 + 164 | 0) >> 2] = 1;
   HEAP32[($1_1 + 168 | 0) >> 2] = i64toi32_i32$0;
   HEAP32[($1_1 + 100 | 0) >> 2] = 1;
   HEAP32[($1_1 + 160 | 0) >> 2] = $1_1 + 96 | 0;
   HEAP32[($1_1 + 96 | 0) >> 2] = $1_1 + 116 | 0;
   $13($1_1 + 140 | 0 | 0, $2_1 | 0);
   $48($1_1 + 128 | 0 | 0);
   HEAP32[($1_1 + 136 | 0) >> 2] = HEAP32[($1_1 + 148 | 0) >> 2] | 0;
   i64toi32_i32$0 = HEAP32[($1_1 + 140 | 0) >> 2] | 0;
   i64toi32_i32$1 = HEAP32[($1_1 + 144 | 0) >> 2] | 0;
   $294 = i64toi32_i32$0;
   i64toi32_i32$0 = $1_1;
   HEAP32[($1_1 + 128 | 0) >> 2] = $294;
   HEAP32[($1_1 + 132 | 0) >> 2] = i64toi32_i32$1;
  }
  HEAP32[($1_1 + 156 | 0) >> 2] = 1;
  HEAP32[($1_1 + 152 | 0) >> 2] = 1049408;
  i64toi32_i32$0 = $1_1;
  i64toi32_i32$1 = 0;
  HEAP32[($1_1 + 164 | 0) >> 2] = 1;
  HEAP32[($1_1 + 168 | 0) >> 2] = i64toi32_i32$1;
  HEAP32[($1_1 + 100 | 0) >> 2] = 1;
  $2_1 = $1_1 + 96 | 0;
  HEAP32[($1_1 + 160 | 0) >> 2] = $2_1;
  HEAP32[($1_1 + 96 | 0) >> 2] = $1_1 + 128 | 0;
  $3_1 = $1_1 + 140 | 0;
  $4_1 = $1_1 + 152 | 0;
  $13($3_1 | 0, $4_1 | 0);
  $48($3_1 | 0);
  HEAP32[($1_1 + 88 | 0) >> 2] = HEAP32[($1_1 + 136 | 0) >> 2] | 0;
  i64toi32_i32$1 = HEAP32[($1_1 + 128 | 0) >> 2] | 0;
  i64toi32_i32$0 = HEAP32[($1_1 + 132 | 0) >> 2] | 0;
  $320 = i64toi32_i32$1;
  i64toi32_i32$1 = $1_1;
  HEAP32[($1_1 + 80 | 0) >> 2] = $320;
  HEAP32[($1_1 + 84 | 0) >> 2] = i64toi32_i32$0;
  $48($1_1 + 116 | 0 | 0);
  $19($2_1 | 0, 1048972 | 0, 27 | 0);
  $28($4_1 | 0, 0 | 0);
  $3_1 = HEAP32[($1_1 + 156 | 0) >> 2] | 0;
  if ((HEAP32[($1_1 + 152 | 0) >> 2] | 0 | 0) != (1 | 0)) {
   HEAP32[($1_1 + 124 | 0) >> 2] = 0;
   $4_1 = HEAP32[($1_1 + 160 | 0) >> 2] | 0;
   HEAP32[($1_1 + 120 | 0) >> 2] = $4_1;
   HEAP32[($1_1 + 116 | 0) >> 2] = $3_1;
   block9 : {
    block8 : {
     if ((HEAP32[($1_1 + 104 | 0) >> 2] | 0 | 0) == (2 | 0)) {
      $33_1 = HEAP32[($1_1 + 100 | 0) >> 2] | 0;
      if ((HEAPU8[$33_1 >> 0] | 0 | ((HEAPU8[($33_1 + 1 | 0) >> 0] | 0) << 8 | 0) | 0 | 0) == (12406 | 0)) {
       break block8
      }
     }
     $2_1 = 0;
     $6_1 = HEAP32[($1_1 + 12 | 0) >> 2] | 0;
     $5_1 = HEAP32[($1_1 + 16 | 0) >> 2] | 0;
     if ($3_1 >>> 0 < $5_1 >>> 0) {
      $37($1_1 + 116 | 0 | 0, 0 | 0, $5_1 | 0);
      $4_1 = HEAP32[($1_1 + 120 | 0) >> 2] | 0;
      $361 = HEAP32[($1_1 + 124 | 0) >> 2] | 0;
     } else {
      $361 = $2_1
     }
     $7($361 + $4_1 | 0 | 0, $6_1 | 0, $5_1 | 0) | 0;
     $2_1 = (HEAP32[($1_1 + 124 | 0) >> 2] | 0) + $5_1 | 0;
     HEAP32[($1_1 + 124 | 0) >> 2] = $2_1;
     $4_1 = HEAP32[($1_1 + 36 | 0) >> 2] | 0;
     $3_1 = HEAP32[($1_1 + 40 | 0) >> 2] | 0;
     if ($3_1 >>> 0 > ((HEAP32[($1_1 + 116 | 0) >> 2] | 0) - $2_1 | 0) >>> 0) {
      $37($1_1 + 116 | 0 | 0, $2_1 | 0, $3_1 | 0);
      $393 = HEAP32[($1_1 + 124 | 0) >> 2] | 0;
     } else {
      $393 = $2_1
     }
     $7($393 + (HEAP32[($1_1 + 120 | 0) >> 2] | 0) | 0 | 0, $4_1 | 0, $3_1 | 0) | 0;
     $2_1 = (HEAP32[($1_1 + 124 | 0) >> 2] | 0) + $3_1 | 0;
     HEAP32[($1_1 + 124 | 0) >> 2] = $2_1;
     $4_1 = HEAP32[($1_1 + 68 | 0) >> 2] | 0;
     $3_1 = HEAP32[($1_1 + 72 | 0) >> 2] | 0;
     if ($3_1 >>> 0 > ((HEAP32[($1_1 + 116 | 0) >> 2] | 0) - $2_1 | 0) >>> 0) {
      $37($1_1 + 116 | 0 | 0, $2_1 | 0, $3_1 | 0);
      $426 = HEAP32[($1_1 + 124 | 0) >> 2] | 0;
     } else {
      $426 = $2_1
     }
     $7($426 + (HEAP32[($1_1 + 120 | 0) >> 2] | 0) | 0 | 0, $4_1 | 0, $3_1 | 0) | 0;
     $2_1 = (HEAP32[($1_1 + 124 | 0) >> 2] | 0) + $3_1 | 0;
     HEAP32[($1_1 + 124 | 0) >> 2] = $2_1;
     $4_1 = HEAP32[($1_1 + 52 | 0) >> 2] | 0;
     $3_1 = HEAP32[($1_1 + 56 | 0) >> 2] | 0;
     if ($3_1 >>> 0 > ((HEAP32[($1_1 + 116 | 0) >> 2] | 0) - $2_1 | 0) >>> 0) {
      $37($1_1 + 116 | 0 | 0, $2_1 | 0, $3_1 | 0);
      $459 = HEAP32[($1_1 + 124 | 0) >> 2] | 0;
     } else {
      $459 = $2_1
     }
     $7($459 + (HEAP32[($1_1 + 120 | 0) >> 2] | 0) | 0 | 0, $4_1 | 0, $3_1 | 0) | 0;
     $3_1 = (HEAP32[($1_1 + 124 | 0) >> 2] | 0) + $3_1 | 0;
     HEAP32[($1_1 + 124 | 0) >> 2] = $3_1;
     $4_1 = HEAP32[($1_1 + 24 | 0) >> 2] | 0;
     $2_1 = HEAP32[($1_1 + 28 | 0) >> 2] | 0;
     if ($2_1 >>> 0 > ((HEAP32[($1_1 + 116 | 0) >> 2] | 0) - $3_1 | 0) >>> 0) {
      $37($1_1 + 116 | 0 | 0, $3_1 | 0, $2_1 | 0);
      $492 = HEAP32[($1_1 + 124 | 0) >> 2] | 0;
     } else {
      $492 = $3_1
     }
     $7($492 + (HEAP32[($1_1 + 120 | 0) >> 2] | 0) | 0 | 0, $4_1 | 0, $2_1 | 0) | 0;
     break block9;
    }
    $2_1 = 0;
    $6_1 = HEAP32[($1_1 + 24 | 0) >> 2] | 0;
    $5_1 = HEAP32[($1_1 + 28 | 0) >> 2] | 0;
    if ($3_1 >>> 0 < $5_1 >>> 0) {
     $37($1_1 + 116 | 0 | 0, 0 | 0, $5_1 | 0);
     $4_1 = HEAP32[($1_1 + 120 | 0) >> 2] | 0;
     $517 = HEAP32[($1_1 + 124 | 0) >> 2] | 0;
    } else {
     $517 = $2_1
    }
    $7($517 + $4_1 | 0 | 0, $6_1 | 0, $5_1 | 0) | 0;
    $2_1 = (HEAP32[($1_1 + 124 | 0) >> 2] | 0) + $5_1 | 0;
    HEAP32[($1_1 + 124 | 0) >> 2] = $2_1;
    $4_1 = HEAP32[($1_1 + 36 | 0) >> 2] | 0;
    $3_1 = HEAP32[($1_1 + 40 | 0) >> 2] | 0;
    if ($3_1 >>> 0 > ((HEAP32[($1_1 + 116 | 0) >> 2] | 0) - $2_1 | 0) >>> 0) {
     $37($1_1 + 116 | 0 | 0, $2_1 | 0, $3_1 | 0);
     $549 = HEAP32[($1_1 + 124 | 0) >> 2] | 0;
    } else {
     $549 = $2_1
    }
    $7($549 + (HEAP32[($1_1 + 120 | 0) >> 2] | 0) | 0 | 0, $4_1 | 0, $3_1 | 0) | 0;
    $2_1 = (HEAP32[($1_1 + 124 | 0) >> 2] | 0) + $3_1 | 0;
    HEAP32[($1_1 + 124 | 0) >> 2] = $2_1;
    $4_1 = HEAP32[($1_1 + 52 | 0) >> 2] | 0;
    $3_1 = HEAP32[($1_1 + 56 | 0) >> 2] | 0;
    if ($3_1 >>> 0 > ((HEAP32[($1_1 + 116 | 0) >> 2] | 0) - $2_1 | 0) >>> 0) {
     $37($1_1 + 116 | 0 | 0, $2_1 | 0, $3_1 | 0);
     $582 = HEAP32[($1_1 + 124 | 0) >> 2] | 0;
    } else {
     $582 = $2_1
    }
    $7($582 + (HEAP32[($1_1 + 120 | 0) >> 2] | 0) | 0 | 0, $4_1 | 0, $3_1 | 0) | 0;
    $3_1 = (HEAP32[($1_1 + 124 | 0) >> 2] | 0) + $3_1 | 0;
    HEAP32[($1_1 + 124 | 0) >> 2] = $3_1;
    $4_1 = HEAP32[($1_1 + 68 | 0) >> 2] | 0;
    $2_1 = HEAP32[($1_1 + 72 | 0) >> 2] | 0;
    if ($2_1 >>> 0 > ((HEAP32[($1_1 + 116 | 0) >> 2] | 0) - $3_1 | 0) >>> 0) {
     $37($1_1 + 116 | 0 | 0, $3_1 | 0, $2_1 | 0);
     $615 = HEAP32[($1_1 + 124 | 0) >> 2] | 0;
    } else {
     $615 = $3_1
    }
    $7($615 + (HEAP32[($1_1 + 120 | 0) >> 2] | 0) | 0 | 0, $4_1 | 0, $2_1 | 0) | 0;
   }
   $2_1 = (HEAP32[($1_1 + 124 | 0) >> 2] | 0) + $2_1 | 0;
   HEAP32[($1_1 + 124 | 0) >> 2] = $2_1;
   $4_1 = HEAP32[($1_1 + 84 | 0) >> 2] | 0;
   $3_1 = HEAP32[($1_1 + 88 | 0) >> 2] | 0;
   if ($3_1 >>> 0 > ((HEAP32[($1_1 + 116 | 0) >> 2] | 0) - $2_1 | 0) >>> 0) {
    $37($1_1 + 116 | 0 | 0, $2_1 | 0, $3_1 | 0);
    $648 = HEAP32[($1_1 + 124 | 0) >> 2] | 0;
   } else {
    $648 = $2_1
   }
   $7($648 + (HEAP32[($1_1 + 120 | 0) >> 2] | 0) | 0 | 0, $4_1 | 0, $3_1 | 0) | 0;
   HEAP32[($1_1 + 124 | 0) >> 2] = (HEAP32[($1_1 + 124 | 0) >> 2] | 0) + $3_1 | 0;
   HEAP32[($1_1 + 156 | 0) >> 2] = 1;
   HEAP32[($1_1 + 152 | 0) >> 2] = 1049528;
   i64toi32_i32$1 = $1_1;
   i64toi32_i32$0 = 0;
   HEAP32[($1_1 + 164 | 0) >> 2] = 1;
   HEAP32[($1_1 + 168 | 0) >> 2] = i64toi32_i32$0;
   HEAP32[($1_1 + 132 | 0) >> 2] = 1;
   $3_1 = $1_1 + 128 | 0;
   HEAP32[($1_1 + 160 | 0) >> 2] = $3_1;
   $5_1 = $1_1 + 116 | 0;
   HEAP32[($1_1 + 128 | 0) >> 2] = $5_1;
   $2_1 = $1_1 + 140 | 0;
   $4_1 = $1_1 + 152 | 0;
   $13($2_1 | 0, $4_1 | 0);
   $48($2_1 | 0);
   $31($3_1 | 0, HEAP32[($1_1 + 120 | 0) >> 2] | 0 | 0, HEAP32[($1_1 + 124 | 0) >> 2] | 0 | 0);
   HEAP32[($1_1 + 156 | 0) >> 2] = 1;
   HEAP32[($1_1 + 152 | 0) >> 2] = 1049556;
   i64toi32_i32$1 = $1_1;
   i64toi32_i32$0 = 0;
   HEAP32[($1_1 + 164 | 0) >> 2] = 1;
   HEAP32[($1_1 + 168 | 0) >> 2] = i64toi32_i32$0;
   HEAP32[($1_1 + 112 | 0) >> 2] = 1;
   HEAP32[($1_1 + 160 | 0) >> 2] = $1_1 + 108 | 0;
   HEAP32[($1_1 + 108 | 0) >> 2] = $3_1;
   $13($2_1 | 0, $4_1 | 0);
   $48($2_1 | 0);
   HEAP32[($1_1 + 160 | 0) >> 2] = HEAP32[($1_1 + 136 | 0) >> 2] | 0;
   i64toi32_i32$0 = HEAP32[($1_1 + 128 | 0) >> 2] | 0;
   i64toi32_i32$1 = HEAP32[($1_1 + 132 | 0) >> 2] | 0;
   $704 = i64toi32_i32$0;
   i64toi32_i32$0 = $1_1;
   HEAP32[($1_1 + 152 | 0) >> 2] = $704;
   HEAP32[($1_1 + 156 | 0) >> 2] = i64toi32_i32$1;
   $48($5_1 | 0);
   $48($1_1 + 96 | 0 | 0);
   $48($1_1 + 80 | 0 | 0);
   $48($1_1 - -64 | 0 | 0);
   $48($1_1 + 48 | 0 | 0);
   $48($1_1 + 32 | 0 | 0);
   $48($1_1 + 20 | 0 | 0);
   $48($1_1 + 8 | 0 | 0);
   $33($1_1 | 0, $4_1 | 0, 1048692 | 0);
   i64toi32_i32$1 = HEAP32[$1_1 >> 2] | 0;
   i64toi32_i32$0 = HEAP32[($1_1 + 4 | 0) >> 2] | 0;
   $724 = i64toi32_i32$1;
   i64toi32_i32$1 = $0_1;
   HEAP32[i64toi32_i32$1 >> 2] = $724;
   HEAP32[(i64toi32_i32$1 + 4 | 0) >> 2] = i64toi32_i32$0;
   global$0 = $1_1 + 176 | 0;
   return;
  }
  $49($3_1 | 0, HEAP32[($1_1 + 160 | 0) >> 2] | 0 | 0, 1048824 | 0);
  wasm2js_trap();
 }
 
 function $2($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $2_1 = 0, $3_1 = 0, $4_1 = 0, $5_1 = 0, $6_1 = 0, $7_1 = 0, $8_1 = 0, $9_1 = 0, $10_1 = 0, $11_1 = 0, $12_1 = 0, $13_1 = 0, $14_1 = 0, $15_1 = 0, $16_1 = 0, $17_1 = 0, $18_1 = 0, $19_1 = 0, $20_1 = 0, $21_1 = 0, $22_1 = 0, $23_1 = 0, $24_1 = 0, $25_1 = 0, $32_1 = 0, $150 = 0, $239 = 0, $289 = 0, $323 = 0, $324 = 0, $388 = 0, $540 = 0, $601 = 0, $605 = 0, $652 = 0, $858 = 0, $861 = 0, $916 = 0, $919 = 0, wasm2js_i32$0 = 0, wasm2js_i32$1 = 0;
  $9_1 = HEAP32[($1_1 + 16 | 0) >> 2] | 0;
  $7_1 = HEAP32[($1_1 + 32 | 0) >> 2] | 0;
  $32_1 = $7_1;
  $10_1 = HEAP32[($1_1 + 48 | 0) >> 2] | 0;
  $11_1 = HEAP32[$1_1 >> 2] | 0;
  $12_1 = HEAP32[($1_1 + 36 | 0) >> 2] | 0;
  $13_1 = HEAP32[($1_1 + 52 | 0) >> 2] | 0;
  $14_1 = HEAP32[($1_1 + 4 | 0) >> 2] | 0;
  $15_1 = HEAP32[($1_1 + 20 | 0) >> 2] | 0;
  $25_1 = HEAP32[$0_1 >> 2] | 0;
  $16_1 = HEAP32[($0_1 + 8 | 0) >> 2] | 0;
  $8_1 = HEAP32[($0_1 + 4 | 0) >> 2] | 0;
  $24_1 = HEAP32[($0_1 + 12 | 0) >> 2] | 0;
  $2_1 = (__wasm_rotl_i32(($11_1 + (($25_1 + ($16_1 & $8_1 | 0) | 0) + ($24_1 & ($8_1 ^ -1 | 0) | 0) | 0) | 0) - 680876936 | 0 | 0, 7 | 0) | 0) + $8_1 | 0;
  $3_1 = (__wasm_rotl_i32(((($14_1 + $24_1 | 0) + ($16_1 & ($2_1 ^ -1 | 0) | 0) | 0) + ($2_1 & $8_1 | 0) | 0) - 389564586 | 0 | 0, 12 | 0) | 0) + $2_1 | 0;
  $17_1 = HEAP32[($1_1 + 12 | 0) >> 2] | 0;
  $18_1 = HEAP32[($1_1 + 8 | 0) >> 2] | 0;
  $5_1 = $3_1 + (__wasm_rotl_i32(((($16_1 + $18_1 | 0) + ($8_1 & ($3_1 ^ -1 | 0) | 0) | 0) + ($2_1 & $3_1 | 0) | 0) + 606105819 | 0 | 0, 17 | 0) | 0) | 0;
  $4_1 = (__wasm_rotl_i32(((($8_1 + $17_1 | 0) + ($2_1 & ($5_1 ^ -1 | 0) | 0) | 0) + ($3_1 & $5_1 | 0) | 0) - 1044525330 | 0 | 0, 22 | 0) | 0) + $5_1 | 0;
  $2_1 = (__wasm_rotl_i32(((($9_1 + $2_1 | 0) + ($3_1 & ($4_1 ^ -1 | 0) | 0) | 0) + ($4_1 & $5_1 | 0) | 0) - 176418897 | 0 | 0, 7 | 0) | 0) + $4_1 | 0;
  $150 = $7_1 + $2_1 | 0;
  $3_1 = (__wasm_rotl_i32(((($3_1 + $15_1 | 0) + ($5_1 & ($2_1 ^ -1 | 0) | 0) | 0) + ($2_1 & $4_1 | 0) | 0) + 1200080426 | 0 | 0, 12 | 0) | 0) + $2_1 | 0;
  $19_1 = HEAP32[($1_1 + 28 | 0) >> 2] | 0;
  $20_1 = HEAP32[($1_1 + 24 | 0) >> 2] | 0;
  $5_1 = $3_1 + (__wasm_rotl_i32(((($20_1 + $5_1 | 0) + ($4_1 & ($3_1 ^ -1 | 0) | 0) | 0) + ($2_1 & $3_1 | 0) | 0) - 1473231341 | 0 | 0, 17 | 0) | 0) | 0;
  $2_1 = (__wasm_rotl_i32(((($19_1 + $4_1 | 0) + ($2_1 & ($5_1 ^ -1 | 0) | 0) | 0) + ($3_1 & $5_1 | 0) | 0) - 45705983 | 0 | 0, 22 | 0) | 0) + $5_1 | 0;
  $4_1 = (__wasm_rotl_i32((($150 + ($3_1 & ($2_1 ^ -1 | 0) | 0) | 0) + ($2_1 & $5_1 | 0) | 0) + 1770035416 | 0 | 0, 7 | 0) | 0) + $2_1 | 0;
  $3_1 = (__wasm_rotl_i32(((($3_1 + $12_1 | 0) + ($5_1 & ($4_1 ^ -1 | 0) | 0) | 0) + ($2_1 & $4_1 | 0) | 0) - 1958414417 | 0 | 0, 12 | 0) | 0) + $4_1 | 0;
  $21_1 = HEAP32[($1_1 + 44 | 0) >> 2] | 0;
  $239 = $21_1 + $2_1 | 0;
  $22_1 = HEAP32[($1_1 + 40 | 0) >> 2] | 0;
  $2_1 = $3_1 + (__wasm_rotl_i32(((($22_1 + $5_1 | 0) + ($2_1 & ($3_1 ^ -1 | 0) | 0) | 0) + ($3_1 & $4_1 | 0) | 0) - 42063 | 0 | 0, 17 | 0) | 0) | 0;
  $5_1 = (__wasm_rotl_i32((($239 + ($4_1 & ($2_1 ^ -1 | 0) | 0) | 0) + ($2_1 & $3_1 | 0) | 0) - 1990404162 | 0 | 0, 22 | 0) | 0) + $2_1 | 0;
  $6_1 = (__wasm_rotl_i32(((($10_1 + $4_1 | 0) + ($3_1 & ($5_1 ^ -1 | 0) | 0) | 0) + ($2_1 & $5_1 | 0) | 0) + 1804603682 | 0 | 0, 7 | 0) | 0) + $5_1 | 0;
  $23_1 = HEAP32[($1_1 + 56 | 0) >> 2] | 0;
  $289 = $23_1 + $2_1 | 0;
  $4_1 = (__wasm_rotl_i32(((($3_1 + $13_1 | 0) + ($2_1 & ($6_1 ^ -1 | 0) | 0) | 0) + ($5_1 & $6_1 | 0) | 0) - 40341101 | 0 | 0, 12 | 0) | 0) + $6_1 | 0;
  $2_1 = $4_1 ^ -1 | 0;
  $3_1 = (__wasm_rotl_i32((($289 + ($5_1 & $2_1 | 0) | 0) + ($4_1 & $6_1 | 0) | 0) - 1502002290 | 0 | 0, 17 | 0) | 0) + $4_1 | 0;
  $323 = ($14_1 + $6_1 | 0) + ($3_1 & $2_1 | 0) | 0;
  $324 = $5_1;
  $5_1 = HEAP32[($1_1 + 60 | 0) >> 2] | 0;
  $1_1 = $3_1 ^ -1 | 0;
  $6_1 = (__wasm_rotl_i32(((($324 + $5_1 | 0) + ($6_1 & $1_1 | 0) | 0) + ($3_1 & $4_1 | 0) | 0) + 1236535329 | 0 | 0, 22 | 0) | 0) + $3_1 | 0;
  $2_1 = (__wasm_rotl_i32(($323 + ($6_1 & $4_1 | 0) | 0) - 165796510 | 0 | 0, 5 | 0) | 0) + $6_1 | 0;
  $4_1 = (__wasm_rotl_i32(((($4_1 + $20_1 | 0) + ($1_1 & $6_1 | 0) | 0) + ($2_1 & $3_1 | 0) | 0) - 1069501632 | 0 | 0, 9 | 0) | 0) + $2_1 | 0;
  $3_1 = (__wasm_rotl_i32(((($3_1 + $21_1 | 0) + ($2_1 & ($6_1 ^ -1 | 0) | 0) | 0) + ($4_1 & $6_1 | 0) | 0) + 643717713 | 0 | 0, 14 | 0) | 0) + $4_1 | 0;
  $388 = ($15_1 + $2_1 | 0) + ($3_1 & ($4_1 ^ -1 | 0) | 0) | 0;
  $2_1 = (__wasm_rotl_i32(((($6_1 + $11_1 | 0) + ($4_1 & ($2_1 ^ -1 | 0) | 0) | 0) + ($2_1 & $3_1 | 0) | 0) - 373897302 | 0 | 0, 20 | 0) | 0) + $3_1 | 0;
  $1_1 = (__wasm_rotl_i32(($388 + ($2_1 & $4_1 | 0) | 0) - 701558691 | 0 | 0, 5 | 0) | 0) + $2_1 | 0;
  $4_1 = (__wasm_rotl_i32(((($4_1 + $22_1 | 0) + ($2_1 & ($3_1 ^ -1 | 0) | 0) | 0) + ($1_1 & $3_1 | 0) | 0) + 38016083 | 0 | 0, 9 | 0) | 0) + $1_1 | 0;
  $3_1 = (__wasm_rotl_i32(((($3_1 + $5_1 | 0) + ($1_1 & ($2_1 ^ -1 | 0) | 0) | 0) + ($4_1 & $2_1 | 0) | 0) - 660478335 | 0 | 0, 14 | 0) | 0) + $4_1 | 0;
  $2_1 = (__wasm_rotl_i32(((($2_1 + $9_1 | 0) + ($4_1 & ($1_1 ^ -1 | 0) | 0) | 0) + ($1_1 & $3_1 | 0) | 0) - 405537848 | 0 | 0, 20 | 0) | 0) + $3_1 | 0;
  $1_1 = (__wasm_rotl_i32(((($12_1 + $1_1 | 0) + ($3_1 & ($4_1 ^ -1 | 0) | 0) | 0) + ($2_1 & $4_1 | 0) | 0) + 568446438 | 0 | 0, 5 | 0) | 0) + $2_1 | 0;
  $4_1 = (__wasm_rotl_i32(((($4_1 + $23_1 | 0) + ($2_1 & ($3_1 ^ -1 | 0) | 0) | 0) + ($1_1 & $3_1 | 0) | 0) - 1019803690 | 0 | 0, 9 | 0) | 0) + $1_1 | 0;
  $3_1 = (__wasm_rotl_i32(((($3_1 + $17_1 | 0) + ($1_1 & ($2_1 ^ -1 | 0) | 0) | 0) + ($4_1 & $2_1 | 0) | 0) - 187363961 | 0 | 0, 14 | 0) | 0) + $4_1 | 0;
  $2_1 = (__wasm_rotl_i32(((($2_1 + $7_1 | 0) + ($4_1 & ($1_1 ^ -1 | 0) | 0) | 0) + ($1_1 & $3_1 | 0) | 0) + 1163531501 | 0 | 0, 20 | 0) | 0) + $3_1 | 0;
  $1_1 = (__wasm_rotl_i32(((($13_1 + $1_1 | 0) + ($3_1 & ($4_1 ^ -1 | 0) | 0) | 0) + ($2_1 & $4_1 | 0) | 0) - 1444681467 | 0 | 0, 5 | 0) | 0) + $2_1 | 0;
  $540 = $15_1 + $1_1 | 0;
  $6_1 = (__wasm_rotl_i32(((($4_1 + $18_1 | 0) + ($2_1 & ($3_1 ^ -1 | 0) | 0) | 0) + ($1_1 & $3_1 | 0) | 0) - 51403784 | 0 | 0, 9 | 0) | 0) + $1_1 | 0;
  $4_1 = (__wasm_rotl_i32(((($3_1 + $19_1 | 0) + ($1_1 & ($2_1 ^ -1 | 0) | 0) | 0) + ($2_1 & $6_1 | 0) | 0) + 1735328473 | 0 | 0, 14 | 0) | 0) + $6_1 | 0;
  $3_1 = (__wasm_rotl_i32(((($2_1 + $10_1 | 0) + ($6_1 & ($1_1 ^ -1 | 0) | 0) | 0) + ($4_1 & $1_1 | 0) | 0) - 1926607734 | 0 | 0, 20 | 0) | 0) + $4_1 | 0;
  $1_1 = $3_1 ^ $4_1 | 0;
  $2_1 = (__wasm_rotl_i32(($540 + ($1_1 ^ $6_1 | 0) | 0) - 378558 | 0 | 0, 4 | 0) | 0) + $3_1 | 0;
  $601 = $14_1 + $2_1 | 0;
  $605 = $2_1;
  $2_1 = (__wasm_rotl_i32((($6_1 + $7_1 | 0) + ($1_1 ^ $2_1 | 0) | 0) - 2022574463 | 0 | 0, 11 | 0) | 0) + $2_1 | 0;
  $1_1 = $605 ^ $2_1 | 0;
  $4_1 = (__wasm_rotl_i32((($4_1 + $21_1 | 0) + ($1_1 ^ $3_1 | 0) | 0) + 1839030562 | 0 | 0, 16 | 0) | 0) + $2_1 | 0;
  $7_1 = (__wasm_rotl_i32((($3_1 + $23_1 | 0) + ($1_1 ^ $4_1 | 0) | 0) - 35309556 | 0 | 0, 23 | 0) | 0) + $4_1 | 0;
  $1_1 = (__wasm_rotl_i32(($601 + (($4_1 ^ $2_1 | 0) ^ $7_1 | 0) | 0) - 1530992060 | 0 | 0, 4 | 0) | 0) + $7_1 | 0;
  $652 = $4_1 + $19_1 | 0;
  $4_1 = (__wasm_rotl_i32((($2_1 + $9_1 | 0) + (($4_1 ^ $7_1 | 0) ^ $1_1 | 0) | 0) + 1272893353 | 0 | 0, 11 | 0) | 0) + $1_1 | 0;
  $3_1 = (__wasm_rotl_i32(($652 + ($4_1 ^ ($1_1 ^ $7_1 | 0) | 0) | 0) - 155497632 | 0 | 0, 16 | 0) | 0) + $4_1 | 0;
  $2_1 = (__wasm_rotl_i32((($7_1 + $22_1 | 0) + (($1_1 ^ $4_1 | 0) ^ $3_1 | 0) | 0) - 1094730640 | 0 | 0, 23 | 0) | 0) + $3_1 | 0;
  $1_1 = (__wasm_rotl_i32((($13_1 + $1_1 | 0) + (($3_1 ^ $4_1 | 0) ^ $2_1 | 0) | 0) + 681279174 | 0 | 0, 4 | 0) | 0) + $2_1 | 0;
  $4_1 = (__wasm_rotl_i32((($4_1 + $11_1 | 0) + (($2_1 ^ $3_1 | 0) ^ $1_1 | 0) | 0) - 358537222 | 0 | 0, 11 | 0) | 0) + $1_1 | 0;
  $3_1 = (__wasm_rotl_i32((($3_1 + $17_1 | 0) + ($4_1 ^ ($1_1 ^ $2_1 | 0) | 0) | 0) - 722521979 | 0 | 0, 16 | 0) | 0) + $4_1 | 0;
  $2_1 = (__wasm_rotl_i32((($2_1 + $20_1 | 0) + (($1_1 ^ $4_1 | 0) ^ $3_1 | 0) | 0) + 76029189 | 0 | 0, 23 | 0) | 0) + $3_1 | 0;
  $1_1 = (__wasm_rotl_i32((($12_1 + $1_1 | 0) + (($3_1 ^ $4_1 | 0) ^ $2_1 | 0) | 0) - 640364487 | 0 | 0, 4 | 0) | 0) + $2_1 | 0;
  $4_1 = (__wasm_rotl_i32((($4_1 + $10_1 | 0) + (($2_1 ^ $3_1 | 0) ^ $1_1 | 0) | 0) - 421815835 | 0 | 0, 11 | 0) | 0) + $1_1 | 0;
  $3_1 = (__wasm_rotl_i32((($3_1 + $5_1 | 0) + (($1_1 ^ $2_1 | 0) ^ $4_1 | 0) | 0) + 530742520 | 0 | 0, 16 | 0) | 0) + $4_1 | 0;
  $2_1 = (__wasm_rotl_i32((($2_1 + $18_1 | 0) + (($4_1 ^ $1_1 | 0) ^ $3_1 | 0) | 0) - 995338651 | 0 | 0, 23 | 0) | 0) + $3_1 | 0;
  $1_1 = (__wasm_rotl_i32((($11_1 + $1_1 | 0) + (($2_1 | ($4_1 ^ -1 | 0) | 0) ^ $3_1 | 0) | 0) - 198630844 | 0 | 0, 6 | 0) | 0) + $2_1 | 0;
  $4_1 = (__wasm_rotl_i32((($4_1 + $19_1 | 0) + (($1_1 | ($3_1 ^ -1 | 0) | 0) ^ $2_1 | 0) | 0) + 1126891415 | 0 | 0, 10 | 0) | 0) + $1_1 | 0;
  $3_1 = (__wasm_rotl_i32((($3_1 + $23_1 | 0) + (($4_1 | ($2_1 ^ -1 | 0) | 0) ^ $1_1 | 0) | 0) - 1416354905 | 0 | 0, 15 | 0) | 0) + $4_1 | 0;
  $2_1 = (__wasm_rotl_i32((($2_1 + $15_1 | 0) + (($3_1 | ($1_1 ^ -1 | 0) | 0) ^ $4_1 | 0) | 0) - 57434055 | 0 | 0, 21 | 0) | 0) + $3_1 | 0;
  $1_1 = (__wasm_rotl_i32((($10_1 + $1_1 | 0) + (($2_1 | ($4_1 ^ -1 | 0) | 0) ^ $3_1 | 0) | 0) + 1700485571 | 0 | 0, 6 | 0) | 0) + $2_1 | 0;
  $858 = $32_1 + $1_1 | 0;
  $861 = $2_1 + $14_1 | 0;
  $4_1 = (__wasm_rotl_i32((($4_1 + $17_1 | 0) + (($1_1 | ($3_1 ^ -1 | 0) | 0) ^ $2_1 | 0) | 0) - 1894986606 | 0 | 0, 10 | 0) | 0) + $1_1 | 0;
  $2_1 = (__wasm_rotl_i32((($3_1 + $22_1 | 0) + (($4_1 | ($2_1 ^ -1 | 0) | 0) ^ $1_1 | 0) | 0) - 1051523 | 0 | 0, 15 | 0) | 0) + $4_1 | 0;
  $1_1 = (__wasm_rotl_i32(($861 + (($2_1 | ($1_1 ^ -1 | 0) | 0) ^ $4_1 | 0) | 0) - 2054922799 | 0 | 0, 21 | 0) | 0) + $2_1 | 0;
  $3_1 = (__wasm_rotl_i32(($858 + (($1_1 | ($4_1 ^ -1 | 0) | 0) ^ $2_1 | 0) | 0) + 1873313359 | 0 | 0, 6 | 0) | 0) + $1_1 | 0;
  $916 = $1_1 + $13_1 | 0;
  $919 = $2_1 + $20_1 | 0;
  $2_1 = (__wasm_rotl_i32((($4_1 + $5_1 | 0) + (($3_1 | ($2_1 ^ -1 | 0) | 0) ^ $1_1 | 0) | 0) - 30611744 | 0 | 0, 10 | 0) | 0) + $3_1 | 0;
  $1_1 = (__wasm_rotl_i32(($919 + (($2_1 | ($1_1 ^ -1 | 0) | 0) ^ $3_1 | 0) | 0) - 1560198380 | 0 | 0, 15 | 0) | 0) + $2_1 | 0;
  $4_1 = (__wasm_rotl_i32(($916 + (($1_1 | ($3_1 ^ -1 | 0) | 0) ^ $2_1 | 0) | 0) + 1309151649 | 0 | 0, 21 | 0) | 0) + $1_1 | 0;
  $3_1 = (__wasm_rotl_i32((($9_1 + $3_1 | 0) + (($4_1 | ($2_1 ^ -1 | 0) | 0) ^ $1_1 | 0) | 0) - 145523070 | 0 | 0, 6 | 0) | 0) + $4_1 | 0;
  HEAP32[$0_1 >> 2] = $3_1 + $25_1 | 0;
  $2_1 = (__wasm_rotl_i32((($2_1 + $21_1 | 0) + (($3_1 | ($1_1 ^ -1 | 0) | 0) ^ $4_1 | 0) | 0) - 1120210379 | 0 | 0, 10 | 0) | 0) + $3_1 | 0;
  HEAP32[($0_1 + 12 | 0) >> 2] = $24_1 + $2_1 | 0;
  $1_1 = (__wasm_rotl_i32((($1_1 + $18_1 | 0) + (($2_1 | ($4_1 ^ -1 | 0) | 0) ^ $3_1 | 0) | 0) + 718787259 | 0 | 0, 15 | 0) | 0) + $2_1 | 0;
  HEAP32[($0_1 + 8 | 0) >> 2] = $16_1 + $1_1 | 0;
  (wasm2js_i32$0 = $0_1, wasm2js_i32$1 = ($1_1 + $8_1 | 0) + (__wasm_rotl_i32((($4_1 + $12_1 | 0) + (($1_1 | ($3_1 ^ -1 | 0) | 0) ^ $2_1 | 0) | 0) - 343485551 | 0 | 0, 21 | 0) | 0) | 0), HEAP32[(wasm2js_i32$0 + 4 | 0) >> 2] = wasm2js_i32$1;
 }
 
 function $3($0_1) {
  $0_1 = $0_1 | 0;
  var $1_1 = 0, $2_1 = 0, $3_1 = 0, i64toi32_i32$0 = 0, $4_1 = 0, i64toi32_i32$1 = 0, i64toi32_i32$2 = 0, $5_1 = 0, $18_1 = 0, $77 = 0, $19_1 = 0, $20_1 = 0, $21_1 = 0, $110 = 0, $158 = 0, $194 = 0, $227 = 0, $53_1 = 0, $82 = 0, $283 = 0, $297 = 0;
  $1_1 = global$0 - 128 | 0;
  global$0 = $1_1;
  $27($1_1 + 12 | 0 | 0);
  $19($1_1 + 24 | 0 | 0, 1048972 | 0, 27 | 0);
  $14($1_1 + 36 | 0 | 0);
  $2_1 = $1_1 + 68 | 0;
  $19($2_1 | 0, 1049416 | 0, 22 | 0);
  HEAP32[($1_1 + 108 | 0) >> 2] = 2;
  HEAP32[($1_1 + 104 | 0) >> 2] = 1049024;
  i64toi32_i32$1 = $1_1;
  i64toi32_i32$0 = 0;
  HEAP32[($1_1 + 116 | 0) >> 2] = 1;
  HEAP32[($1_1 + 120 | 0) >> 2] = i64toi32_i32$0;
  HEAP32[($1_1 + 96 | 0) >> 2] = 1;
  $3_1 = $1_1 + 92 | 0;
  HEAP32[($1_1 + 112 | 0) >> 2] = $3_1;
  HEAP32[($1_1 + 92 | 0) >> 2] = $2_1;
  $5_1 = $1_1 + 80 | 0;
  $4_1 = $1_1 + 104 | 0;
  $13($5_1 | 0, $4_1 | 0);
  HEAP32[($1_1 + 108 | 0) >> 2] = 1;
  HEAP32[($1_1 + 104 | 0) >> 2] = 1049448;
  i64toi32_i32$1 = $1_1;
  i64toi32_i32$0 = 0;
  HEAP32[($1_1 + 116 | 0) >> 2] = 1;
  HEAP32[($1_1 + 120 | 0) >> 2] = i64toi32_i32$0;
  HEAP32[($1_1 + 52 | 0) >> 2] = 1;
  HEAP32[($1_1 + 112 | 0) >> 2] = $1_1 + 48 | 0;
  HEAP32[($1_1 + 48 | 0) >> 2] = $5_1;
  $13($3_1 | 0, $4_1 | 0);
  $48($3_1 | 0);
  HEAP32[($1_1 + 56 | 0) >> 2] = HEAP32[($1_1 + 88 | 0) >> 2] | 0;
  i64toi32_i32$2 = $1_1;
  i64toi32_i32$0 = HEAP32[($1_1 + 80 | 0) >> 2] | 0;
  i64toi32_i32$1 = HEAP32[($1_1 + 84 | 0) >> 2] | 0;
  $53_1 = i64toi32_i32$0;
  i64toi32_i32$0 = $1_1;
  HEAP32[($1_1 + 48 | 0) >> 2] = $53_1;
  HEAP32[($1_1 + 52 | 0) >> 2] = i64toi32_i32$1;
  $48($2_1 | 0);
  $28($4_1 | 0, 0 | 0);
  $3_1 = HEAP32[($1_1 + 108 | 0) >> 2] | 0;
  if ((HEAP32[($1_1 + 104 | 0) >> 2] | 0 | 0) != (1 | 0)) {
   HEAP32[($1_1 + 76 | 0) >> 2] = 0;
   $4_1 = HEAP32[($1_1 + 112 | 0) >> 2] | 0;
   HEAP32[($1_1 + 72 | 0) >> 2] = $4_1;
   HEAP32[($1_1 + 68 | 0) >> 2] = $3_1;
   if ($3_1 >>> 0 <= 9 >>> 0) {
    $37($2_1 | 0, 0 | 0, 10 | 0);
    $4_1 = HEAP32[($1_1 + 72 | 0) >> 2] | 0;
    $77 = HEAP32[($1_1 + 76 | 0) >> 2] | 0;
   } else {
    $77 = 0
   }
   $2_1 = $77 + $4_1 | 0;
   i64toi32_i32$2 = 1049464;
   i64toi32_i32$1 = HEAPU8[i64toi32_i32$2 >> 0] | 0 | ((HEAPU8[(i64toi32_i32$2 + 1 | 0) >> 0] | 0) << 8 | 0) | 0 | ((HEAPU8[(i64toi32_i32$2 + 2 | 0) >> 0] | 0) << 16 | 0 | ((HEAPU8[(i64toi32_i32$2 + 3 | 0) >> 0] | 0) << 24 | 0) | 0) | 0;
   i64toi32_i32$0 = HEAPU8[(i64toi32_i32$2 + 4 | 0) >> 0] | 0 | ((HEAPU8[(i64toi32_i32$2 + 5 | 0) >> 0] | 0) << 8 | 0) | 0 | ((HEAPU8[(i64toi32_i32$2 + 6 | 0) >> 0] | 0) << 16 | 0 | ((HEAPU8[(i64toi32_i32$2 + 7 | 0) >> 0] | 0) << 24 | 0) | 0) | 0;
   $82 = i64toi32_i32$1;
   i64toi32_i32$1 = $2_1;
   $18_1 = $82;
   HEAP8[$2_1 >> 0] = $18_1;
   HEAP8[($2_1 + 1 | 0) >> 0] = $18_1 >>> 8 | 0;
   HEAP8[($2_1 + 2 | 0) >> 0] = $18_1 >>> 16 | 0;
   HEAP8[($2_1 + 3 | 0) >> 0] = $18_1 >>> 24 | 0;
   HEAP8[($2_1 + 4 | 0) >> 0] = i64toi32_i32$0;
   HEAP8[($2_1 + 5 | 0) >> 0] = i64toi32_i32$0 >>> 8 | 0;
   HEAP8[($2_1 + 6 | 0) >> 0] = i64toi32_i32$0 >>> 16 | 0;
   HEAP8[($2_1 + 7 | 0) >> 0] = i64toi32_i32$0 >>> 24 | 0;
   $19_1 = 1049472;
   $20_1 = $2_1 + 8 | 0;
   $21_1 = HEAPU8[$19_1 >> 0] | 0 | ((HEAPU8[($19_1 + 1 | 0) >> 0] | 0) << 8 | 0) | 0;
   HEAP8[$20_1 >> 0] = $21_1;
   HEAP8[($20_1 + 1 | 0) >> 0] = $21_1 >>> 8 | 0;
   $2_1 = (HEAP32[($1_1 + 76 | 0) >> 2] | 0) + 10 | 0;
   HEAP32[($1_1 + 76 | 0) >> 2] = $2_1;
   $4_1 = HEAP32[($1_1 + 40 | 0) >> 2] | 0;
   $3_1 = HEAP32[($1_1 + 44 | 0) >> 2] | 0;
   if ($3_1 >>> 0 > ((HEAP32[($1_1 + 68 | 0) >> 2] | 0) - $2_1 | 0) >>> 0) {
    $37($1_1 + 68 | 0 | 0, $2_1 | 0, $3_1 | 0);
    $110 = HEAP32[($1_1 + 76 | 0) >> 2] | 0;
   } else {
    $110 = $2_1
   }
   $7($110 + (HEAP32[($1_1 + 72 | 0) >> 2] | 0) | 0 | 0, $4_1 | 0, $3_1 | 0) | 0;
   HEAP32[($1_1 + 76 | 0) >> 2] = (HEAP32[($1_1 + 76 | 0) >> 2] | 0) + $3_1 | 0;
   HEAP32[($1_1 + 108 | 0) >> 2] = 2;
   HEAP32[($1_1 + 104 | 0) >> 2] = 1049024;
   i64toi32_i32$1 = $1_1;
   i64toi32_i32$0 = 0;
   HEAP32[($1_1 + 116 | 0) >> 2] = 1;
   HEAP32[($1_1 + 120 | 0) >> 2] = i64toi32_i32$0;
   HEAP32[($1_1 + 84 | 0) >> 2] = 1;
   HEAP32[($1_1 + 112 | 0) >> 2] = $1_1 + 80 | 0;
   HEAP32[($1_1 + 80 | 0) >> 2] = $1_1 + 24 | 0;
   $13($1_1 + 92 | 0 | 0, $1_1 + 104 | 0 | 0);
   $4_1 = HEAP32[($1_1 + 96 | 0) >> 2] | 0;
   $2_1 = HEAP32[($1_1 + 100 | 0) >> 2] | 0;
   $3_1 = HEAP32[($1_1 + 76 | 0) >> 2] | 0;
   if ($2_1 >>> 0 > ((HEAP32[($1_1 + 68 | 0) >> 2] | 0) - $3_1 | 0) >>> 0) {
    $37($1_1 + 68 | 0 | 0, $3_1 | 0, $2_1 | 0);
    $158 = HEAP32[($1_1 + 76 | 0) >> 2] | 0;
   } else {
    $158 = $3_1
   }
   $7($158 + (HEAP32[($1_1 + 72 | 0) >> 2] | 0) | 0 | 0, $4_1 | 0, $2_1 | 0) | 0;
   HEAP32[($1_1 + 76 | 0) >> 2] = (HEAP32[($1_1 + 76 | 0) >> 2] | 0) + $2_1 | 0;
   $48($1_1 + 92 | 0 | 0);
   $4_1 = HEAP32[($1_1 + 16 | 0) >> 2] | 0;
   $2_1 = HEAP32[($1_1 + 20 | 0) >> 2] | 0;
   $3_1 = HEAP32[($1_1 + 76 | 0) >> 2] | 0;
   if ($2_1 >>> 0 > ((HEAP32[($1_1 + 68 | 0) >> 2] | 0) - $3_1 | 0) >>> 0) {
    $37($1_1 + 68 | 0 | 0, $3_1 | 0, $2_1 | 0);
    $194 = HEAP32[($1_1 + 76 | 0) >> 2] | 0;
   } else {
    $194 = $3_1
   }
   $7($194 + (HEAP32[($1_1 + 72 | 0) >> 2] | 0) | 0 | 0, $4_1 | 0, $2_1 | 0) | 0;
   $2_1 = (HEAP32[($1_1 + 76 | 0) >> 2] | 0) + $2_1 | 0;
   HEAP32[($1_1 + 76 | 0) >> 2] = $2_1;
   $4_1 = HEAP32[($1_1 + 52 | 0) >> 2] | 0;
   $3_1 = HEAP32[($1_1 + 56 | 0) >> 2] | 0;
   if ($3_1 >>> 0 > ((HEAP32[($1_1 + 68 | 0) >> 2] | 0) - $2_1 | 0) >>> 0) {
    $37($1_1 + 68 | 0 | 0, $2_1 | 0, $3_1 | 0);
    $227 = HEAP32[($1_1 + 76 | 0) >> 2] | 0;
   } else {
    $227 = $2_1
   }
   $7($227 + (HEAP32[($1_1 + 72 | 0) >> 2] | 0) | 0 | 0, $4_1 | 0, $3_1 | 0) | 0;
   HEAP32[($1_1 + 76 | 0) >> 2] = (HEAP32[($1_1 + 76 | 0) >> 2] | 0) + $3_1 | 0;
   HEAP32[($1_1 + 108 | 0) >> 2] = 1;
   HEAP32[($1_1 + 104 | 0) >> 2] = 1049488;
   i64toi32_i32$1 = $1_1;
   i64toi32_i32$0 = 0;
   HEAP32[($1_1 + 116 | 0) >> 2] = 1;
   HEAP32[($1_1 + 120 | 0) >> 2] = i64toi32_i32$0;
   HEAP32[($1_1 + 84 | 0) >> 2] = 1;
   $3_1 = $1_1 + 80 | 0;
   HEAP32[($1_1 + 112 | 0) >> 2] = $3_1;
   $5_1 = $1_1 + 68 | 0;
   HEAP32[($1_1 + 80 | 0) >> 2] = $5_1;
   $2_1 = $1_1 + 92 | 0;
   $4_1 = $1_1 + 104 | 0;
   $13($2_1 | 0, $4_1 | 0);
   $48($2_1 | 0);
   $31($3_1 | 0, HEAP32[($1_1 + 72 | 0) >> 2] | 0 | 0, HEAP32[($1_1 + 76 | 0) >> 2] | 0 | 0);
   HEAP32[($1_1 + 108 | 0) >> 2] = 1;
   HEAP32[($1_1 + 104 | 0) >> 2] = 1049508;
   i64toi32_i32$1 = $1_1;
   i64toi32_i32$0 = 0;
   HEAP32[($1_1 + 116 | 0) >> 2] = 1;
   HEAP32[($1_1 + 120 | 0) >> 2] = i64toi32_i32$0;
   HEAP32[($1_1 + 64 | 0) >> 2] = 1;
   HEAP32[($1_1 + 112 | 0) >> 2] = $1_1 + 60 | 0;
   HEAP32[($1_1 + 60 | 0) >> 2] = $3_1;
   $13($2_1 | 0, $4_1 | 0);
   $48($2_1 | 0);
   HEAP32[($1_1 + 112 | 0) >> 2] = HEAP32[($1_1 + 88 | 0) >> 2] | 0;
   i64toi32_i32$2 = $1_1;
   i64toi32_i32$0 = HEAP32[($1_1 + 80 | 0) >> 2] | 0;
   i64toi32_i32$1 = HEAP32[($1_1 + 84 | 0) >> 2] | 0;
   $283 = i64toi32_i32$0;
   i64toi32_i32$0 = $1_1;
   HEAP32[($1_1 + 104 | 0) >> 2] = $283;
   HEAP32[($1_1 + 108 | 0) >> 2] = i64toi32_i32$1;
   $48($5_1 | 0);
   $48($1_1 + 48 | 0 | 0);
   $48($1_1 + 36 | 0 | 0);
   $48($1_1 + 24 | 0 | 0);
   $48($1_1 + 12 | 0 | 0);
   $33($1_1 | 0, $4_1 | 0, 1048692 | 0);
   i64toi32_i32$2 = $1_1;
   i64toi32_i32$1 = HEAP32[$1_1 >> 2] | 0;
   i64toi32_i32$0 = HEAP32[($1_1 + 4 | 0) >> 2] | 0;
   $297 = i64toi32_i32$1;
   i64toi32_i32$1 = $0_1;
   HEAP32[i64toi32_i32$1 >> 2] = $297;
   HEAP32[(i64toi32_i32$1 + 4 | 0) >> 2] = i64toi32_i32$0;
   global$0 = $1_1 + 128 | 0;
   return;
  }
  $49($3_1 | 0, HEAP32[($1_1 + 112 | 0) >> 2] | 0 | 0, 1048824 | 0);
  wasm2js_trap();
 }
 
 function $4($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $3_1 = 0, $2_1 = 0, $4_1 = 0, $5_1 = 0, $6_1 = 0, $7_1 = 0, $8_1 = 0, $9_1 = 0, $205 = 0, $134 = 0, $144 = 0, $154 = 0;
  block4 : {
   block : {
    $3_1 = ($0_1 + 3 | 0) & -4 | 0;
    $8_1 = $3_1 - $0_1 | 0;
    if ($1_1 >>> 0 < $8_1 >>> 0) {
     break block
    }
    $6_1 = $1_1 - $8_1 | 0;
    if ($6_1 >>> 0 < 4 >>> 0) {
     break block
    }
    $7_1 = $6_1 & 3 | 0;
    $1_1 = 0;
    block1 : {
     $9_1 = ($0_1 | 0) == ($3_1 | 0);
     if ($9_1) {
      break block1
     }
     block2 : {
      $5_1 = $0_1 - $3_1 | 0;
      if ($5_1 >>> 0 > -4 >>> 0) {
       $3_1 = 0;
       break block2;
      }
      $3_1 = 0;
      label : while (1) {
       $2_1 = $0_1 + $3_1 | 0;
       $1_1 = ((($1_1 + ((HEAP8[$2_1 >> 0] | 0 | 0) > (-65 | 0)) | 0) + ((HEAP8[($2_1 + 1 | 0) >> 0] | 0 | 0) > (-65 | 0)) | 0) + ((HEAP8[($2_1 + 2 | 0) >> 0] | 0 | 0) > (-65 | 0)) | 0) + ((HEAP8[($2_1 + 3 | 0) >> 0] | 0 | 0) > (-65 | 0)) | 0;
       $3_1 = $3_1 + 4 | 0;
       if ($3_1) {
        continue label
       }
       break label;
      };
     }
     if ($9_1) {
      break block1
     }
     $2_1 = $0_1 + $3_1 | 0;
     label1 : while (1) {
      $1_1 = $1_1 + ((HEAP8[$2_1 >> 0] | 0 | 0) > (-65 | 0)) | 0;
      $2_1 = $2_1 + 1 | 0;
      $5_1 = $5_1 + 1 | 0;
      if ($5_1) {
       continue label1
      }
      break label1;
     };
    }
    $0_1 = $0_1 + $8_1 | 0;
    block3 : {
     if (!$7_1) {
      break block3
     }
     $3_1 = $0_1 + ($6_1 & -4 | 0) | 0;
     $4_1 = (HEAP8[$3_1 >> 0] | 0 | 0) > (-65 | 0);
     if (($7_1 | 0) == (1 | 0)) {
      break block3
     }
     $4_1 = $4_1 + ((HEAP8[($3_1 + 1 | 0) >> 0] | 0 | 0) > (-65 | 0)) | 0;
     if (($7_1 | 0) == (2 | 0)) {
      break block3
     }
     $4_1 = $4_1 + ((HEAP8[($3_1 + 2 | 0) >> 0] | 0 | 0) > (-65 | 0)) | 0;
    }
    $5_1 = $6_1 >>> 2 | 0;
    $4_1 = $1_1 + $4_1 | 0;
    label3 : while (1) {
     $3_1 = $0_1;
     if (!$5_1) {
      break block4
     }
     $6_1 = $5_1 >>> 0 >= 192 >>> 0 ? 192 : $5_1;
     $7_1 = $6_1 & 3 | 0;
     $8_1 = $6_1 << 2 | 0;
     $2_1 = 0;
     if ($5_1 >>> 0 >= 4 >>> 0) {
      $9_1 = $0_1 + ($8_1 & 1008 | 0) | 0;
      $1_1 = $0_1;
      label2 : while (1) {
       $0_1 = HEAP32[$1_1 >> 2] | 0;
       $134 = ((($0_1 ^ -1 | 0) >>> 7 | 0 | ($0_1 >>> 6 | 0) | 0) & 16843009 | 0) + $2_1 | 0;
       $0_1 = HEAP32[($1_1 + 4 | 0) >> 2] | 0;
       $144 = $134 + ((($0_1 ^ -1 | 0) >>> 7 | 0 | ($0_1 >>> 6 | 0) | 0) & 16843009 | 0) | 0;
       $0_1 = HEAP32[($1_1 + 8 | 0) >> 2] | 0;
       $154 = $144 + ((($0_1 ^ -1 | 0) >>> 7 | 0 | ($0_1 >>> 6 | 0) | 0) & 16843009 | 0) | 0;
       $0_1 = HEAP32[($1_1 + 12 | 0) >> 2] | 0;
       $2_1 = $154 + ((($0_1 ^ -1 | 0) >>> 7 | 0 | ($0_1 >>> 6 | 0) | 0) & 16843009 | 0) | 0;
       $1_1 = $1_1 + 16 | 0;
       if (($1_1 | 0) != ($9_1 | 0)) {
        continue label2
       }
       break label2;
      };
     }
     $5_1 = $5_1 - $6_1 | 0;
     $0_1 = $3_1 + $8_1 | 0;
     $4_1 = (Math_imul((($2_1 >>> 8 | 0) & 16711935 | 0) + ($2_1 & 16711935 | 0) | 0, 65537) >>> 16 | 0) + $4_1 | 0;
     if (!$7_1) {
      continue label3
     }
     break label3;
    };
    block5 : {
     $0_1 = $3_1 + (($6_1 & 252 | 0) << 2 | 0) | 0;
     $1_1 = HEAP32[$0_1 >> 2] | 0;
     $1_1 = (($1_1 ^ -1 | 0) >>> 7 | 0 | ($1_1 >>> 6 | 0) | 0) & 16843009 | 0;
     $205 = $1_1;
     if (($7_1 | 0) == (1 | 0)) {
      break block5
     }
     $1_1 = HEAP32[($0_1 + 4 | 0) >> 2] | 0;
     $1_1 = $205 + ((($1_1 ^ -1 | 0) >>> 7 | 0 | ($1_1 >>> 6 | 0) | 0) & 16843009 | 0) | 0;
     $205 = $1_1;
     if (($7_1 | 0) == (2 | 0)) {
      break block5
     }
     $0_1 = HEAP32[($0_1 + 8 | 0) >> 2] | 0;
     $205 = ((($0_1 ^ -1 | 0) >>> 7 | 0 | ($0_1 >>> 6 | 0) | 0) & 16843009 | 0) + $1_1 | 0;
    }
    $1_1 = $205;
    return (Math_imul((($1_1 >>> 8 | 0) & 459007 | 0) + ($1_1 & 16711935 | 0) | 0, 65537) >>> 16 | 0) + $4_1 | 0 | 0;
   }
   if (!$1_1) {
    return 0 | 0
   }
   $3_1 = $1_1 & 3 | 0;
   block6 : {
    if ($1_1 >>> 0 < 4 >>> 0) {
     break block6
    }
    $5_1 = $1_1 & -4 | 0;
    label4 : while (1) {
     $1_1 = $0_1 + $2_1 | 0;
     $4_1 = ((($4_1 + ((HEAP8[$1_1 >> 0] | 0 | 0) > (-65 | 0)) | 0) + ((HEAP8[($1_1 + 1 | 0) >> 0] | 0 | 0) > (-65 | 0)) | 0) + ((HEAP8[($1_1 + 2 | 0) >> 0] | 0 | 0) > (-65 | 0)) | 0) + ((HEAP8[($1_1 + 3 | 0) >> 0] | 0 | 0) > (-65 | 0)) | 0;
     $2_1 = $2_1 + 4 | 0;
     if (($5_1 | 0) != ($2_1 | 0)) {
      continue label4
     }
     break label4;
    };
   }
   if (!$3_1) {
    break block4
   }
   $1_1 = $0_1 + $2_1 | 0;
   label5 : while (1) {
    $4_1 = $4_1 + ((HEAP8[$1_1 >> 0] | 0 | 0) > (-65 | 0)) | 0;
    $1_1 = $1_1 + 1 | 0;
    $3_1 = $3_1 - 1 | 0;
    if ($3_1) {
     continue label5
    }
    break label5;
   };
  }
  return $4_1 | 0;
 }
 
 function $5($0_1, $1_1, $2_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  var $3_1 = 0, $4_1 = 0, $6_1 = 0, $5_1 = 0, $39_1 = 0, $7_1 = 0, $8_1 = 0, $77 = 0, $9_1 = 0, $67_1 = 0, $68_1 = 0;
  block5 : {
   $9_1 = HEAP32[$0_1 >> 2] | 0;
   $4_1 = HEAP32[($0_1 + 8 | 0) >> 2] | 0;
   if ($9_1 | $4_1 | 0) {
    block : {
     if (!($4_1 & 1 | 0)) {
      break block
     }
     $7_1 = $1_1 + $2_1 | 0;
     block1 : {
      $6_1 = HEAP32[($0_1 + 12 | 0) >> 2] | 0;
      if (!$6_1) {
       $4_1 = $1_1;
       break block1;
      }
      $4_1 = $1_1;
      label : while (1) {
       $3_1 = $4_1;
       if (($3_1 | 0) == ($7_1 | 0)) {
        break block
       }
       block2 : {
        $8_1 = HEAP8[$3_1 >> 0] | 0;
        $39_1 = $3_1 + 1 | 0;
        if (($8_1 | 0) >= (0 | 0)) {
         break block2
        }
        $39_1 = $3_1 + 2 | 0;
        if ($8_1 >>> 0 < -32 >>> 0) {
         break block2
        }
        $39_1 = $3_1 + 3 | 0;
        if ($8_1 >>> 0 < -16 >>> 0) {
         break block2
        }
        $39_1 = $3_1 + 4 | 0;
       }
       $4_1 = $39_1;
       $5_1 = ($4_1 - $3_1 | 0) + $5_1 | 0;
       $6_1 = $6_1 - 1 | 0;
       if ($6_1) {
        continue label
       }
       break label;
      };
     }
     if (($4_1 | 0) == ($7_1 | 0)) {
      break block
     }
     HEAP8[$4_1 >> 0] | 0;
     $67_1 = $5_1;
     $68_1 = $2_1;
     block4 : {
      block3 : {
       if (!$5_1) {
        break block3
       }
       if ($2_1 >>> 0 <= $5_1 >>> 0) {
        if (($2_1 | 0) == ($5_1 | 0)) {
         break block3
        }
        $77 = 0;
        break block4;
       }
       if ((HEAP8[($1_1 + $5_1 | 0) >> 0] | 0 | 0) >= (-64 | 0)) {
        break block3
       }
       $77 = 0;
       break block4;
      }
      $77 = $1_1;
     }
     $3_1 = $77;
     $2_1 = $3_1 ? $67_1 : $68_1;
     $1_1 = $3_1 ? $3_1 : $1_1;
    }
    if (!$9_1) {
     break block5
    }
    $7_1 = HEAP32[($0_1 + 4 | 0) >> 2] | 0;
    block6 : {
     if ($2_1 >>> 0 >= 16 >>> 0) {
      $3_1 = $4($1_1 | 0, $2_1 | 0) | 0;
      break block6;
     }
     if (!$2_1) {
      $3_1 = 0;
      break block6;
     }
     $6_1 = $2_1 & 3 | 0;
     block7 : {
      if ($2_1 >>> 0 < 4 >>> 0) {
       $3_1 = 0;
       $5_1 = 0;
       break block7;
      }
      $8_1 = $2_1 & 12 | 0;
      $3_1 = 0;
      $5_1 = 0;
      label1 : while (1) {
       $4_1 = $1_1 + $5_1 | 0;
       $3_1 = ((($3_1 + ((HEAP8[$4_1 >> 0] | 0 | 0) > (-65 | 0)) | 0) + ((HEAP8[($4_1 + 1 | 0) >> 0] | 0 | 0) > (-65 | 0)) | 0) + ((HEAP8[($4_1 + 2 | 0) >> 0] | 0 | 0) > (-65 | 0)) | 0) + ((HEAP8[($4_1 + 3 | 0) >> 0] | 0 | 0) > (-65 | 0)) | 0;
       $5_1 = $5_1 + 4 | 0;
       if (($8_1 | 0) != ($5_1 | 0)) {
        continue label1
       }
       break label1;
      };
     }
     if (!$6_1) {
      break block6
     }
     $4_1 = $1_1 + $5_1 | 0;
     label2 : while (1) {
      $3_1 = $3_1 + ((HEAP8[$4_1 >> 0] | 0 | 0) > (-65 | 0)) | 0;
      $4_1 = $4_1 + 1 | 0;
      $6_1 = $6_1 - 1 | 0;
      if ($6_1) {
       continue label2
      }
      break label2;
     };
    }
    block11 : {
     if ($3_1 >>> 0 < $7_1 >>> 0) {
      $6_1 = $7_1 - $3_1 | 0;
      block10 : {
       block9 : {
        block8 : {
         $4_1 = HEAPU8[($0_1 + 24 | 0) >> 0] | 0;
         $3_1 = ($4_1 | 0) != (3 | 0) ? $4_1 : 0;
         switch ($3_1 - 1 | 0 | 0) {
         case 0:
          break block8;
         case 1:
          break block9;
         default:
          break block10;
         };
        }
        $3_1 = $6_1;
        $6_1 = 0;
        break block10;
       }
       $3_1 = $6_1 >>> 1 | 0;
       $6_1 = ($6_1 + 1 | 0) >>> 1 | 0;
      }
      $3_1 = $3_1 + 1 | 0;
      $5_1 = HEAP32[($0_1 + 16 | 0) >> 2] | 0;
      $4_1 = HEAP32[($0_1 + 32 | 0) >> 2] | 0;
      $0_1 = HEAP32[($0_1 + 28 | 0) >> 2] | 0;
      label3 : while (1) {
       $3_1 = $3_1 - 1 | 0;
       if (!$3_1) {
        break block11
       }
       if (!(FUNCTION_TABLE[HEAP32[($4_1 + 16 | 0) >> 2] | 0 | 0]($0_1, $5_1) | 0)) {
        continue label3
       }
       break label3;
      };
      return 1 | 0;
     }
     break block5;
    }
    if (FUNCTION_TABLE[HEAP32[($4_1 + 12 | 0) >> 2] | 0 | 0]($0_1, $1_1, $2_1) | 0) {
     return 1 | 0
    }
    $3_1 = 0;
    label4 : while (1) {
     if (($3_1 | 0) == ($6_1 | 0)) {
      return 0 | 0
     }
     $3_1 = $3_1 + 1 | 0;
     if (!(FUNCTION_TABLE[HEAP32[($4_1 + 16 | 0) >> 2] | 0 | 0]($0_1, $5_1) | 0)) {
      continue label4
     }
     break label4;
    };
    return ($3_1 - 1 | 0) >>> 0 < $6_1 >>> 0 | 0;
   }
   return FUNCTION_TABLE[HEAP32[((HEAP32[($0_1 + 32 | 0) >> 2] | 0) + 12 | 0) >> 2] | 0 | 0](HEAP32[($0_1 + 28 | 0) >> 2] | 0, $1_1, $2_1) | 0 | 0;
  }
  return FUNCTION_TABLE[HEAP32[((HEAP32[($0_1 + 32 | 0) >> 2] | 0) + 12 | 0) >> 2] | 0 | 0](HEAP32[($0_1 + 28 | 0) >> 2] | 0, $1_1, $2_1) | 0 | 0;
 }
 
 function $6($0_1, $1_1, $2_1, $3_1, $4_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  $3_1 = $3_1 | 0;
  $4_1 = $4_1 | 0;
  var $5_1 = 0, $6_1 = 0, $7_1 = 0, $8_1 = 0, $9_1 = 0, $11_1 = 0, $10_1 = 0, $12_1 = 0;
  $8_1 = HEAP32[($0_1 + 20 | 0) >> 2] | 0;
  $6_1 = $8_1 & 1 | 0;
  $12_1 = $6_1 ? 43 : 1114112;
  $6_1 = $4_1 + $6_1 | 0;
  block : {
   if (!($8_1 & 4 | 0)) {
    $1_1 = 0;
    break block;
   }
   block1 : {
    if ($2_1 >>> 0 >= 16 >>> 0) {
     $5_1 = $4($1_1 | 0, $2_1 | 0) | 0;
     break block1;
    }
    if (!$2_1) {
     break block1
    }
    $9_1 = $2_1 & 3 | 0;
    block2 : {
     if ($2_1 >>> 0 < 4 >>> 0) {
      break block2
     }
     $10_1 = $2_1 & 12 | 0;
     label : while (1) {
      $11_1 = $1_1 + $7_1 | 0;
      $5_1 = ((($5_1 + ((HEAP8[$11_1 >> 0] | 0 | 0) > (-65 | 0)) | 0) + ((HEAP8[($11_1 + 1 | 0) >> 0] | 0 | 0) > (-65 | 0)) | 0) + ((HEAP8[($11_1 + 2 | 0) >> 0] | 0 | 0) > (-65 | 0)) | 0) + ((HEAP8[($11_1 + 3 | 0) >> 0] | 0 | 0) > (-65 | 0)) | 0;
      $7_1 = $7_1 + 4 | 0;
      if (($10_1 | 0) != ($7_1 | 0)) {
       continue label
      }
      break label;
     };
    }
    if (!$9_1) {
     break block1
    }
    $7_1 = $1_1 + $7_1 | 0;
    label1 : while (1) {
     $5_1 = $5_1 + ((HEAP8[$7_1 >> 0] | 0 | 0) > (-65 | 0)) | 0;
     $7_1 = $7_1 + 1 | 0;
     $9_1 = $9_1 - 1 | 0;
     if ($9_1) {
      continue label1
     }
     break label1;
    };
   }
   $6_1 = $5_1 + $6_1 | 0;
  }
  if (!(HEAP32[$0_1 >> 2] | 0)) {
   $6_1 = HEAP32[($0_1 + 28 | 0) >> 2] | 0;
   $0_1 = HEAP32[($0_1 + 32 | 0) >> 2] | 0;
   if ($42($6_1 | 0, $0_1 | 0, $12_1 | 0, $1_1 | 0, $2_1 | 0) | 0) {
    return 1 | 0
   }
   return FUNCTION_TABLE[HEAP32[($0_1 + 12 | 0) >> 2] | 0 | 0]($6_1, $3_1, $4_1) | 0 | 0;
  }
  block5 : {
   block4 : {
    block3 : {
     $7_1 = HEAP32[($0_1 + 4 | 0) >> 2] | 0;
     if ($6_1 >>> 0 >= $7_1 >>> 0) {
      $6_1 = HEAP32[($0_1 + 28 | 0) >> 2] | 0;
      $0_1 = HEAP32[($0_1 + 32 | 0) >> 2] | 0;
      if (!($42($6_1 | 0, $0_1 | 0, $12_1 | 0, $1_1 | 0, $2_1 | 0) | 0)) {
       break block3
      }
      return 1 | 0;
     }
     if (!($8_1 & 8 | 0)) {
      break block4
     }
     $8_1 = HEAP32[($0_1 + 16 | 0) >> 2] | 0;
     HEAP32[($0_1 + 16 | 0) >> 2] = 48;
     $10_1 = HEAPU8[($0_1 + 24 | 0) >> 0] | 0;
     $5_1 = 1;
     HEAP8[($0_1 + 24 | 0) >> 0] = 1;
     $9_1 = HEAP32[($0_1 + 28 | 0) >> 2] | 0;
     $11_1 = HEAP32[($0_1 + 32 | 0) >> 2] | 0;
     if ($42($9_1 | 0, $11_1 | 0, $12_1 | 0, $1_1 | 0, $2_1 | 0) | 0) {
      break block5
     }
     $5_1 = ($7_1 - $6_1 | 0) + 1 | 0;
     block6 : {
      label2 : while (1) {
       $5_1 = $5_1 - 1 | 0;
       if (!$5_1) {
        break block6
       }
       if (!(FUNCTION_TABLE[HEAP32[($11_1 + 16 | 0) >> 2] | 0 | 0]($9_1, 48) | 0)) {
        continue label2
       }
       break label2;
      };
      return 1 | 0;
     }
     if (FUNCTION_TABLE[HEAP32[($11_1 + 12 | 0) >> 2] | 0 | 0]($9_1, $3_1, $4_1) | 0) {
      return 1 | 0
     }
     HEAP8[($0_1 + 24 | 0) >> 0] = $10_1;
     HEAP32[($0_1 + 16 | 0) >> 2] = $8_1;
     return 0 | 0;
    }
    $5_1 = FUNCTION_TABLE[HEAP32[($0_1 + 12 | 0) >> 2] | 0 | 0]($6_1, $3_1, $4_1) | 0;
    break block5;
   }
   $6_1 = $7_1 - $6_1 | 0;
   block9 : {
    block8 : {
     block7 : {
      $5_1 = HEAPU8[($0_1 + 24 | 0) >> 0] | 0;
      $5_1 = ($5_1 | 0) == (3 | 0) ? 1 : $5_1;
      switch ($5_1 - 1 | 0 | 0) {
      case 0:
       break block7;
      case 1:
       break block8;
      default:
       break block9;
      };
     }
     $5_1 = $6_1;
     $6_1 = 0;
     break block9;
    }
    $5_1 = $6_1 >>> 1 | 0;
    $6_1 = ($6_1 + 1 | 0) >>> 1 | 0;
   }
   $5_1 = $5_1 + 1 | 0;
   $10_1 = HEAP32[($0_1 + 16 | 0) >> 2] | 0;
   $8_1 = HEAP32[($0_1 + 32 | 0) >> 2] | 0;
   $0_1 = HEAP32[($0_1 + 28 | 0) >> 2] | 0;
   block10 : {
    label3 : while (1) {
     $5_1 = $5_1 - 1 | 0;
     if (!$5_1) {
      break block10
     }
     if (!(FUNCTION_TABLE[HEAP32[($8_1 + 16 | 0) >> 2] | 0 | 0]($0_1, $10_1) | 0)) {
      continue label3
     }
     break label3;
    };
    return 1 | 0;
   }
   $5_1 = 1;
   if ($42($0_1 | 0, $8_1 | 0, $12_1 | 0, $1_1 | 0, $2_1 | 0) | 0) {
    break block5
   }
   if (FUNCTION_TABLE[HEAP32[($8_1 + 12 | 0) >> 2] | 0 | 0]($0_1, $3_1, $4_1) | 0) {
    break block5
   }
   $5_1 = 0;
   label4 : while (1) {
    if (($5_1 | 0) == ($6_1 | 0)) {
     return 0 | 0
    }
    $5_1 = $5_1 + 1 | 0;
    if (!(FUNCTION_TABLE[HEAP32[($8_1 + 16 | 0) >> 2] | 0 | 0]($0_1, $10_1) | 0)) {
     continue label4
    }
    break label4;
   };
   return ($5_1 - 1 | 0) >>> 0 < $6_1 >>> 0 | 0;
  }
  return $5_1 | 0;
 }
 
 function $7($0_1, $1_1, $2_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  var $3_1 = 0, $4_1 = 0, $5_1 = 0, $6_1 = 0, $7_1 = 0, $8_1 = 0, $9_1 = 0, $10_1 = 0, $132 = 0;
  block : {
   if ($2_1 >>> 0 < 16 >>> 0) {
    $3_1 = $0_1;
    break block;
   }
   block1 : {
    $6_1 = (0 - $0_1 | 0) & 3 | 0;
    $5_1 = $0_1 + $6_1 | 0;
    if ($5_1 >>> 0 <= $0_1 >>> 0) {
     break block1
    }
    $3_1 = $0_1;
    $4_1 = $1_1;
    if ($6_1) {
     $7_1 = $6_1;
     label : while (1) {
      HEAP8[$3_1 >> 0] = HEAPU8[$4_1 >> 0] | 0;
      $4_1 = $4_1 + 1 | 0;
      $3_1 = $3_1 + 1 | 0;
      $7_1 = $7_1 - 1 | 0;
      if ($7_1) {
       continue label
      }
      break label;
     };
    }
    if (($6_1 - 1 | 0) >>> 0 < 7 >>> 0) {
     break block1
    }
    label1 : while (1) {
     HEAP8[$3_1 >> 0] = HEAPU8[$4_1 >> 0] | 0;
     HEAP8[($3_1 + 1 | 0) >> 0] = HEAPU8[($4_1 + 1 | 0) >> 0] | 0;
     HEAP8[($3_1 + 2 | 0) >> 0] = HEAPU8[($4_1 + 2 | 0) >> 0] | 0;
     HEAP8[($3_1 + 3 | 0) >> 0] = HEAPU8[($4_1 + 3 | 0) >> 0] | 0;
     HEAP8[($3_1 + 4 | 0) >> 0] = HEAPU8[($4_1 + 4 | 0) >> 0] | 0;
     HEAP8[($3_1 + 5 | 0) >> 0] = HEAPU8[($4_1 + 5 | 0) >> 0] | 0;
     HEAP8[($3_1 + 6 | 0) >> 0] = HEAPU8[($4_1 + 6 | 0) >> 0] | 0;
     HEAP8[($3_1 + 7 | 0) >> 0] = HEAPU8[($4_1 + 7 | 0) >> 0] | 0;
     $4_1 = $4_1 + 8 | 0;
     $3_1 = $3_1 + 8 | 0;
     if (($3_1 | 0) != ($5_1 | 0)) {
      continue label1
     }
     break label1;
    };
   }
   $7_1 = $2_1 - $6_1 | 0;
   $8_1 = $7_1 & -4 | 0;
   $3_1 = $5_1 + $8_1 | 0;
   block2 : {
    $4_1 = $1_1 + $6_1 | 0;
    if (!($4_1 & 3 | 0)) {
     if ($3_1 >>> 0 <= $5_1 >>> 0) {
      break block2
     }
     $1_1 = $4_1;
     label2 : while (1) {
      HEAP32[$5_1 >> 2] = HEAP32[$1_1 >> 2] | 0;
      $1_1 = $1_1 + 4 | 0;
      $5_1 = $5_1 + 4 | 0;
      if ($5_1 >>> 0 < $3_1 >>> 0) {
       continue label2
      }
      break label2;
     };
     break block2;
    }
    if ($3_1 >>> 0 <= $5_1 >>> 0) {
     break block2
    }
    $2_1 = $4_1 << 3 | 0;
    $6_1 = $2_1 & 24 | 0;
    $9_1 = $4_1 & -4 | 0;
    $1_1 = $9_1 + 4 | 0;
    $10_1 = (0 - $2_1 | 0) & 24 | 0;
    $2_1 = HEAP32[$9_1 >> 2] | 0;
    label3 : while (1) {
     $132 = $2_1 >>> $6_1 | 0;
     $2_1 = HEAP32[$1_1 >> 2] | 0;
     HEAP32[$5_1 >> 2] = $132 | ($2_1 << $10_1 | 0) | 0;
     $1_1 = $1_1 + 4 | 0;
     $5_1 = $5_1 + 4 | 0;
     if ($5_1 >>> 0 < $3_1 >>> 0) {
      continue label3
     }
     break label3;
    };
   }
   $2_1 = $7_1 & 3 | 0;
   $1_1 = $4_1 + $8_1 | 0;
  }
  block3 : {
   $6_1 = $2_1 + $3_1 | 0;
   if ($3_1 >>> 0 >= $6_1 >>> 0) {
    break block3
   }
   $4_1 = $2_1 & 7 | 0;
   if ($4_1) {
    label4 : while (1) {
     HEAP8[$3_1 >> 0] = HEAPU8[$1_1 >> 0] | 0;
     $1_1 = $1_1 + 1 | 0;
     $3_1 = $3_1 + 1 | 0;
     $4_1 = $4_1 - 1 | 0;
     if ($4_1) {
      continue label4
     }
     break label4;
    }
   }
   if (($2_1 - 1 | 0) >>> 0 < 7 >>> 0) {
    break block3
   }
   label5 : while (1) {
    HEAP8[$3_1 >> 0] = HEAPU8[$1_1 >> 0] | 0;
    HEAP8[($3_1 + 1 | 0) >> 0] = HEAPU8[($1_1 + 1 | 0) >> 0] | 0;
    HEAP8[($3_1 + 2 | 0) >> 0] = HEAPU8[($1_1 + 2 | 0) >> 0] | 0;
    HEAP8[($3_1 + 3 | 0) >> 0] = HEAPU8[($1_1 + 3 | 0) >> 0] | 0;
    HEAP8[($3_1 + 4 | 0) >> 0] = HEAPU8[($1_1 + 4 | 0) >> 0] | 0;
    HEAP8[($3_1 + 5 | 0) >> 0] = HEAPU8[($1_1 + 5 | 0) >> 0] | 0;
    HEAP8[($3_1 + 6 | 0) >> 0] = HEAPU8[($1_1 + 6 | 0) >> 0] | 0;
    HEAP8[($3_1 + 7 | 0) >> 0] = HEAPU8[($1_1 + 7 | 0) >> 0] | 0;
    $1_1 = $1_1 + 8 | 0;
    $3_1 = $3_1 + 8 | 0;
    if (($3_1 | 0) != ($6_1 | 0)) {
     continue label5
    }
    break label5;
   };
  }
  return $0_1 | 0;
 }
 
 function $8($0_1) {
  $0_1 = $0_1 | 0;
  var $1_1 = 0, $2_1 = 0, $3_1 = 0, $4_1 = 0, $5_1 = 0, $167 = 0, $59_1 = 0;
  $1_1 = $0_1 - 8 | 0;
  $3_1 = HEAP32[($0_1 - 4 | 0) >> 2] | 0;
  $0_1 = $3_1 & -8 | 0;
  $2_1 = $1_1 + $0_1 | 0;
  block1 : {
   block : {
    if ($3_1 & 1 | 0) {
     break block
    }
    if (!($3_1 & 2 | 0)) {
     break block1
    }
    $3_1 = HEAP32[$1_1 >> 2] | 0;
    $0_1 = $3_1 + $0_1 | 0;
    $1_1 = $1_1 - $3_1 | 0;
    if (($1_1 | 0) == (HEAP32[1051584 >> 2] | 0 | 0)) {
     if (((HEAP32[($2_1 + 4 | 0) >> 2] | 0) & 3 | 0 | 0) != (3 | 0)) {
      break block
     }
     HEAP32[1051576 >> 2] = $0_1;
     HEAP32[($2_1 + 4 | 0) >> 2] = (HEAP32[($2_1 + 4 | 0) >> 2] | 0) & -2 | 0;
     HEAP32[($1_1 + 4 | 0) >> 2] = $0_1 | 1 | 0;
     HEAP32[$2_1 >> 2] = $0_1;
     return;
    }
    $15($1_1 | 0, $3_1 | 0);
   }
   block6 : {
    block5 : {
     block3 : {
      block2 : {
       block4 : {
        $3_1 = HEAP32[($2_1 + 4 | 0) >> 2] | 0;
        if (!($3_1 & 2 | 0)) {
         if (($2_1 | 0) == (HEAP32[1051588 >> 2] | 0 | 0)) {
          break block2
         }
         if (($2_1 | 0) == (HEAP32[1051584 >> 2] | 0 | 0)) {
          break block3
         }
         $59_1 = $2_1;
         $2_1 = $3_1 & -8 | 0;
         $15($59_1 | 0, $2_1 | 0);
         $0_1 = $0_1 + $2_1 | 0;
         HEAP32[($1_1 + 4 | 0) >> 2] = $0_1 | 1 | 0;
         HEAP32[($0_1 + $1_1 | 0) >> 2] = $0_1;
         if (($1_1 | 0) != (HEAP32[1051584 >> 2] | 0 | 0)) {
          break block4
         }
         HEAP32[1051576 >> 2] = $0_1;
         return;
        }
        HEAP32[($2_1 + 4 | 0) >> 2] = $3_1 & -2 | 0;
        HEAP32[($1_1 + 4 | 0) >> 2] = $0_1 | 1 | 0;
        HEAP32[($0_1 + $1_1 | 0) >> 2] = $0_1;
       }
       if ($0_1 >>> 0 < 256 >>> 0) {
        break block5
       }
       $18($1_1 | 0, $0_1 | 0);
       $1_1 = 0;
       $0_1 = (HEAP32[1051608 >> 2] | 0) - 1 | 0;
       HEAP32[1051608 >> 2] = $0_1;
       if ($0_1) {
        break block1
       }
       $0_1 = HEAP32[1051296 >> 2] | 0;
       if ($0_1) {
        label : while (1) {
         $1_1 = $1_1 + 1 | 0;
         $0_1 = HEAP32[($0_1 + 8 | 0) >> 2] | 0;
         if ($0_1) {
          continue label
         }
         break label;
        }
       }
       HEAP32[1051608 >> 2] = $1_1 >>> 0 <= 4095 >>> 0 ? 4095 : $1_1;
       return;
      }
      HEAP32[1051588 >> 2] = $1_1;
      $0_1 = (HEAP32[1051580 >> 2] | 0) + $0_1 | 0;
      HEAP32[1051580 >> 2] = $0_1;
      HEAP32[($1_1 + 4 | 0) >> 2] = $0_1 | 1 | 0;
      if ((HEAP32[1051584 >> 2] | 0 | 0) == ($1_1 | 0)) {
       HEAP32[1051576 >> 2] = 0;
       HEAP32[1051584 >> 2] = 0;
      }
      $3_1 = HEAP32[1051600 >> 2] | 0;
      if ($0_1 >>> 0 <= $3_1 >>> 0) {
       break block1
      }
      $2_1 = HEAP32[1051588 >> 2] | 0;
      if (!$2_1) {
       break block1
      }
      $0_1 = 0;
      $4_1 = HEAP32[1051580 >> 2] | 0;
      if ($4_1 >>> 0 < 41 >>> 0) {
       break block6
      }
      $1_1 = 1051288;
      label1 : while (1) {
       $5_1 = HEAP32[$1_1 >> 2] | 0;
       if ($2_1 >>> 0 >= $5_1 >>> 0) {
        if ($2_1 >>> 0 < ($5_1 + (HEAP32[($1_1 + 4 | 0) >> 2] | 0) | 0) >>> 0) {
         break block6
        }
       }
       $1_1 = HEAP32[($1_1 + 8 | 0) >> 2] | 0;
       continue label1;
      };
     }
     HEAP32[1051584 >> 2] = $1_1;
     $0_1 = (HEAP32[1051576 >> 2] | 0) + $0_1 | 0;
     HEAP32[1051576 >> 2] = $0_1;
     HEAP32[($1_1 + 4 | 0) >> 2] = $0_1 | 1 | 0;
     HEAP32[($0_1 + $1_1 | 0) >> 2] = $0_1;
     return;
    }
    $2_1 = ($0_1 & 248 | 0) + 1051304 | 0;
    block7 : {
     $3_1 = HEAP32[1051568 >> 2] | 0;
     $0_1 = 1 << ($0_1 >>> 3 | 0) | 0;
     if (!($3_1 & $0_1 | 0)) {
      HEAP32[1051568 >> 2] = $0_1 | $3_1 | 0;
      $167 = $2_1;
      break block7;
     }
     $167 = HEAP32[($2_1 + 8 | 0) >> 2] | 0;
    }
    $0_1 = $167;
    HEAP32[($2_1 + 8 | 0) >> 2] = $1_1;
    HEAP32[($0_1 + 12 | 0) >> 2] = $1_1;
    HEAP32[($1_1 + 12 | 0) >> 2] = $2_1;
    HEAP32[($1_1 + 8 | 0) >> 2] = $0_1;
    return;
   }
   $1_1 = HEAP32[1051296 >> 2] | 0;
   if ($1_1) {
    label2 : while (1) {
     $0_1 = $0_1 + 1 | 0;
     $1_1 = HEAP32[($1_1 + 8 | 0) >> 2] | 0;
     if ($1_1) {
      continue label2
     }
     break label2;
    }
   }
   HEAP32[1051608 >> 2] = $0_1 >>> 0 <= 4095 >>> 0 ? 4095 : $0_1;
   if ($3_1 >>> 0 >= $4_1 >>> 0) {
    break block1
   }
   HEAP32[1051600 >> 2] = -1;
  }
 }
 
 function $9($1_1, $2_1, $3_1) {
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  $3_1 = $3_1 | 0;
  var $4_1 = 0, $5_1 = 0, $6_1 = 0, $7_1 = 0, $8_1 = 0, $9_1 = 0, $11_1 = 0, $10_1 = 0, $13_1 = 0, $193 = 0, $12_1 = 0;
  $4_1 = global$0 - 48 | 0;
  global$0 = $4_1;
  HEAP32[($4_1 + 44 | 0) >> 2] = $2_1;
  HEAP32[($4_1 + 40 | 0) >> 2] = $1_1;
  HEAP8[($4_1 + 36 | 0) >> 0] = 3;
  HEAP32[($4_1 + 28 | 0) >> 2] = 32;
  HEAP32[($4_1 + 32 | 0) >> 2] = 0;
  HEAP32[($4_1 + 20 | 0) >> 2] = 0;
  HEAP32[($4_1 + 12 | 0) >> 2] = 0;
  block9 : {
   block8 : {
    block1 : {
     block : {
      $11_1 = HEAP32[($3_1 + 16 | 0) >> 2] | 0;
      if (!$11_1) {
       $1_1 = HEAP32[($3_1 + 12 | 0) >> 2] | 0;
       if (!$1_1) {
        break block
       }
       $2_1 = HEAP32[($3_1 + 8 | 0) >> 2] | 0;
       $5_1 = $2_1 + ($1_1 << 3 | 0) | 0;
       $8_1 = (($1_1 - 1 | 0) & 536870911 | 0) + 1 | 0;
       $1_1 = HEAP32[$3_1 >> 2] | 0;
       label : while (1) {
        $6_1 = HEAP32[($1_1 + 4 | 0) >> 2] | 0;
        if ($6_1) {
         if (FUNCTION_TABLE[HEAP32[((HEAP32[($4_1 + 44 | 0) >> 2] | 0) + 12 | 0) >> 2] | 0 | 0](HEAP32[($4_1 + 40 | 0) >> 2] | 0, HEAP32[$1_1 >> 2] | 0, $6_1) | 0) {
          break block1
         }
        }
        if (FUNCTION_TABLE[HEAP32[($2_1 + 4 | 0) >> 2] | 0 | 0](HEAP32[$2_1 >> 2] | 0, $4_1 + 12 | 0) | 0) {
         break block1
        }
        $1_1 = $1_1 + 8 | 0;
        $2_1 = $2_1 + 8 | 0;
        if (($2_1 | 0) != ($5_1 | 0)) {
         continue label
        }
        break label;
       };
       break block;
      }
      $1_1 = HEAP32[($3_1 + 20 | 0) >> 2] | 0;
      if (!$1_1) {
       break block
      }
      $12_1 = $1_1 << 5 | 0;
      $8_1 = (($1_1 - 1 | 0) & 134217727 | 0) + 1 | 0;
      $6_1 = HEAP32[($3_1 + 8 | 0) >> 2] | 0;
      $1_1 = HEAP32[$3_1 >> 2] | 0;
      label1 : while (1) {
       $2_1 = HEAP32[($1_1 + 4 | 0) >> 2] | 0;
       if ($2_1) {
        if (FUNCTION_TABLE[HEAP32[((HEAP32[($4_1 + 44 | 0) >> 2] | 0) + 12 | 0) >> 2] | 0 | 0](HEAP32[($4_1 + 40 | 0) >> 2] | 0, HEAP32[$1_1 >> 2] | 0, $2_1) | 0) {
         break block1
        }
       }
       $2_1 = $9_1 + $11_1 | 0;
       HEAP32[($4_1 + 28 | 0) >> 2] = HEAP32[($2_1 + 16 | 0) >> 2] | 0;
       HEAP8[($4_1 + 36 | 0) >> 0] = HEAPU8[($2_1 + 28 | 0) >> 0] | 0;
       HEAP32[($4_1 + 32 | 0) >> 2] = HEAP32[($2_1 + 24 | 0) >> 2] | 0;
       $5_1 = HEAP32[($2_1 + 12 | 0) >> 2] | 0;
       $10_1 = 0;
       $7_1 = 0;
       block3 : {
        block4 : {
         switch ((HEAP32[($2_1 + 8 | 0) >> 2] | 0) - 1 | 0 | 0) {
         case 0:
          $13_1 = ($5_1 << 3 | 0) + $6_1 | 0;
          if (HEAP32[$13_1 >> 2] | 0) {
           break block3
          }
          $5_1 = HEAP32[($13_1 + 4 | 0) >> 2] | 0;
          break;
         case 1:
          break block3;
         default:
          break block4;
         };
        }
        $7_1 = 1;
       }
       HEAP32[($4_1 + 16 | 0) >> 2] = $5_1;
       HEAP32[($4_1 + 12 | 0) >> 2] = $7_1;
       $5_1 = HEAP32[($2_1 + 4 | 0) >> 2] | 0;
       block6 : {
        block7 : {
         switch ((HEAP32[$2_1 >> 2] | 0) - 1 | 0 | 0) {
         case 0:
          $7_1 = ($5_1 << 3 | 0) + $6_1 | 0;
          if (HEAP32[$7_1 >> 2] | 0) {
           break block6
          }
          $5_1 = HEAP32[($7_1 + 4 | 0) >> 2] | 0;
          break;
         case 1:
          break block6;
         default:
          break block7;
         };
        }
        $10_1 = 1;
       }
       HEAP32[($4_1 + 24 | 0) >> 2] = $5_1;
       HEAP32[($4_1 + 20 | 0) >> 2] = $10_1;
       $2_1 = $6_1 + ((HEAP32[($2_1 + 20 | 0) >> 2] | 0) << 3 | 0) | 0;
       if (FUNCTION_TABLE[HEAP32[($2_1 + 4 | 0) >> 2] | 0 | 0](HEAP32[$2_1 >> 2] | 0, $4_1 + 12 | 0) | 0) {
        break block1
       }
       $1_1 = $1_1 + 8 | 0;
       $9_1 = $9_1 + 32 | 0;
       if (($12_1 | 0) != ($9_1 | 0)) {
        continue label1
       }
       break label1;
      };
     }
     if ($8_1 >>> 0 >= (HEAP32[($3_1 + 4 | 0) >> 2] | 0) >>> 0) {
      break block8
     }
     $1_1 = (HEAP32[$3_1 >> 2] | 0) + ($8_1 << 3 | 0) | 0;
     if (!(FUNCTION_TABLE[HEAP32[((HEAP32[($4_1 + 44 | 0) >> 2] | 0) + 12 | 0) >> 2] | 0 | 0](HEAP32[($4_1 + 40 | 0) >> 2] | 0, HEAP32[$1_1 >> 2] | 0, HEAP32[($1_1 + 4 | 0) >> 2] | 0) | 0)) {
      break block8
     }
    }
    $193 = 1;
    break block9;
   }
   $193 = 0;
  }
  global$0 = $4_1 + 48 | 0;
  return $193 | 0;
 }
 
 function $10($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $2_1 = 0, $3_1 = 0, $99 = 0, $52_1 = 0;
  $2_1 = $0_1 + $1_1 | 0;
  block1 : {
   block : {
    $3_1 = HEAP32[($0_1 + 4 | 0) >> 2] | 0;
    if ($3_1 & 1 | 0) {
     break block
    }
    if (!($3_1 & 2 | 0)) {
     break block1
    }
    $3_1 = HEAP32[$0_1 >> 2] | 0;
    $1_1 = $3_1 + $1_1 | 0;
    $0_1 = $0_1 - $3_1 | 0;
    if (($0_1 | 0) == (HEAP32[1051584 >> 2] | 0 | 0)) {
     if (((HEAP32[($2_1 + 4 | 0) >> 2] | 0) & 3 | 0 | 0) != (3 | 0)) {
      break block
     }
     HEAP32[1051576 >> 2] = $1_1;
     HEAP32[($2_1 + 4 | 0) >> 2] = (HEAP32[($2_1 + 4 | 0) >> 2] | 0) & -2 | 0;
     HEAP32[($0_1 + 4 | 0) >> 2] = $1_1 | 1 | 0;
     HEAP32[$2_1 >> 2] = $1_1;
     break block1;
    }
    $15($0_1 | 0, $3_1 | 0);
   }
   block3 : {
    block2 : {
     block4 : {
      $3_1 = HEAP32[($2_1 + 4 | 0) >> 2] | 0;
      if (!($3_1 & 2 | 0)) {
       if (($2_1 | 0) == (HEAP32[1051588 >> 2] | 0 | 0)) {
        break block2
       }
       if (($2_1 | 0) == (HEAP32[1051584 >> 2] | 0 | 0)) {
        break block3
       }
       $52_1 = $2_1;
       $2_1 = $3_1 & -8 | 0;
       $15($52_1 | 0, $2_1 | 0);
       $1_1 = $1_1 + $2_1 | 0;
       HEAP32[($0_1 + 4 | 0) >> 2] = $1_1 | 1 | 0;
       HEAP32[($0_1 + $1_1 | 0) >> 2] = $1_1;
       if (($0_1 | 0) != (HEAP32[1051584 >> 2] | 0 | 0)) {
        break block4
       }
       HEAP32[1051576 >> 2] = $1_1;
       return;
      }
      HEAP32[($2_1 + 4 | 0) >> 2] = $3_1 & -2 | 0;
      HEAP32[($0_1 + 4 | 0) >> 2] = $1_1 | 1 | 0;
      HEAP32[($0_1 + $1_1 | 0) >> 2] = $1_1;
     }
     if ($1_1 >>> 0 >= 256 >>> 0) {
      $18($0_1 | 0, $1_1 | 0);
      return;
     }
     $2_1 = ($1_1 & 248 | 0) + 1051304 | 0;
     block5 : {
      $3_1 = HEAP32[1051568 >> 2] | 0;
      $1_1 = 1 << ($1_1 >>> 3 | 0) | 0;
      if (!($3_1 & $1_1 | 0)) {
       HEAP32[1051568 >> 2] = $1_1 | $3_1 | 0;
       $99 = $2_1;
       break block5;
      }
      $99 = HEAP32[($2_1 + 8 | 0) >> 2] | 0;
     }
     $1_1 = $99;
     HEAP32[($2_1 + 8 | 0) >> 2] = $0_1;
     HEAP32[($1_1 + 12 | 0) >> 2] = $0_1;
     HEAP32[($0_1 + 12 | 0) >> 2] = $2_1;
     HEAP32[($0_1 + 8 | 0) >> 2] = $1_1;
     return;
    }
    HEAP32[1051588 >> 2] = $0_1;
    $1_1 = (HEAP32[1051580 >> 2] | 0) + $1_1 | 0;
    HEAP32[1051580 >> 2] = $1_1;
    HEAP32[($0_1 + 4 | 0) >> 2] = $1_1 | 1 | 0;
    if (($0_1 | 0) != (HEAP32[1051584 >> 2] | 0 | 0)) {
     break block1
    }
    HEAP32[1051576 >> 2] = 0;
    HEAP32[1051584 >> 2] = 0;
    return;
   }
   HEAP32[1051584 >> 2] = $0_1;
   $1_1 = (HEAP32[1051576 >> 2] | 0) + $1_1 | 0;
   HEAP32[1051576 >> 2] = $1_1;
   HEAP32[($0_1 + 4 | 0) >> 2] = $1_1 | 1 | 0;
   HEAP32[($0_1 + $1_1 | 0) >> 2] = $1_1;
  }
 }
 
 function $11($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $2_1 = 0, $3_1 = 0, $4_1 = 0, $5_1 = 0;
  block : {
   if ($1_1 >>> 0 < 16 >>> 0) {
    $2_1 = $0_1;
    break block;
   }
   block1 : {
    $4_1 = (0 - $0_1 | 0) & 3 | 0;
    $3_1 = $0_1 + $4_1 | 0;
    if ($3_1 >>> 0 <= $0_1 >>> 0) {
     break block1
    }
    $2_1 = $0_1;
    if ($4_1) {
     $5_1 = $4_1;
     label : while (1) {
      HEAP8[$2_1 >> 0] = 0;
      $2_1 = $2_1 + 1 | 0;
      $5_1 = $5_1 - 1 | 0;
      if ($5_1) {
       continue label
      }
      break label;
     };
    }
    if (($4_1 - 1 | 0) >>> 0 < 7 >>> 0) {
     break block1
    }
    label1 : while (1) {
     HEAP8[$2_1 >> 0] = 0;
     HEAP8[($2_1 + 7 | 0) >> 0] = 0;
     HEAP8[($2_1 + 6 | 0) >> 0] = 0;
     HEAP8[($2_1 + 5 | 0) >> 0] = 0;
     HEAP8[($2_1 + 4 | 0) >> 0] = 0;
     HEAP8[($2_1 + 3 | 0) >> 0] = 0;
     HEAP8[($2_1 + 2 | 0) >> 0] = 0;
     HEAP8[($2_1 + 1 | 0) >> 0] = 0;
     $2_1 = $2_1 + 8 | 0;
     if (($2_1 | 0) != ($3_1 | 0)) {
      continue label1
     }
     break label1;
    };
   }
   $1_1 = $1_1 - $4_1 | 0;
   $2_1 = $3_1 + ($1_1 & -4 | 0) | 0;
   if ($2_1 >>> 0 > $3_1 >>> 0) {
    label2 : while (1) {
     HEAP32[$3_1 >> 2] = 0;
     $3_1 = $3_1 + 4 | 0;
     if ($3_1 >>> 0 < $2_1 >>> 0) {
      continue label2
     }
     break label2;
    }
   }
   $1_1 = $1_1 & 3 | 0;
  }
  block2 : {
   $4_1 = $1_1 + $2_1 | 0;
   if ($2_1 >>> 0 >= $4_1 >>> 0) {
    break block2
   }
   $3_1 = $1_1 & 7 | 0;
   if ($3_1) {
    label3 : while (1) {
     HEAP8[$2_1 >> 0] = 0;
     $2_1 = $2_1 + 1 | 0;
     $3_1 = $3_1 - 1 | 0;
     if ($3_1) {
      continue label3
     }
     break label3;
    }
   }
   if (($1_1 - 1 | 0) >>> 0 < 7 >>> 0) {
    break block2
   }
   label4 : while (1) {
    HEAP8[$2_1 >> 0] = 0;
    HEAP8[($2_1 + 7 | 0) >> 0] = 0;
    HEAP8[($2_1 + 6 | 0) >> 0] = 0;
    HEAP8[($2_1 + 5 | 0) >> 0] = 0;
    HEAP8[($2_1 + 4 | 0) >> 0] = 0;
    HEAP8[($2_1 + 3 | 0) >> 0] = 0;
    HEAP8[($2_1 + 2 | 0) >> 0] = 0;
    HEAP8[($2_1 + 1 | 0) >> 0] = 0;
    $2_1 = $2_1 + 8 | 0;
    if (($2_1 | 0) != ($4_1 | 0)) {
     continue label4
    }
    break label4;
   };
  }
  return $0_1 | 0;
 }
 
 function $12($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $2_1 = 0, $3_1 = 0, $4_1 = 0, $5_1 = 0, $6_1 = 0;
  block : {
   $0_1 = $0_1 >>> 0 <= 16 >>> 0 ? 16 : $0_1;
   if ((-65587 - $0_1 | 0) >>> 0 <= $1_1 >>> 0) {
    break block
   }
   $4_1 = $1_1 >>> 0 < 11 >>> 0 ? 16 : ($1_1 + 11 | 0) & -8 | 0;
   $2_1 = $0(($0_1 + $4_1 | 0) + 12 | 0 | 0) | 0;
   if (!$2_1) {
    break block
   }
   $1_1 = $2_1 - 8 | 0;
   block1 : {
    $3_1 = $0_1 - 1 | 0;
    if (!($3_1 & $2_1 | 0)) {
     $0_1 = $1_1;
     break block1;
    }
    $5_1 = $2_1 - 4 | 0;
    $6_1 = HEAP32[$5_1 >> 2] | 0;
    $2_1 = (($2_1 + $3_1 | 0) & (0 - $0_1 | 0) | 0) - 8 | 0;
    $0_1 = $2_1 + (($2_1 - $1_1 | 0) >>> 0 <= 16 >>> 0 ? $0_1 : 0) | 0;
    $2_1 = $0_1 - $1_1 | 0;
    $3_1 = ($6_1 & -8 | 0) - $2_1 | 0;
    if ($6_1 & 3 | 0) {
     HEAP32[($0_1 + 4 | 0) >> 2] = $3_1 | ((HEAP32[($0_1 + 4 | 0) >> 2] | 0) & 1 | 0) | 0 | 2 | 0;
     $3_1 = $0_1 + $3_1 | 0;
     HEAP32[($3_1 + 4 | 0) >> 2] = HEAP32[($3_1 + 4 | 0) >> 2] | 0 | 1 | 0;
     HEAP32[$5_1 >> 2] = $2_1 | ((HEAP32[$5_1 >> 2] | 0) & 1 | 0) | 0 | 2 | 0;
     $3_1 = $1_1 + $2_1 | 0;
     HEAP32[($3_1 + 4 | 0) >> 2] = HEAP32[($3_1 + 4 | 0) >> 2] | 0 | 1 | 0;
     $10($1_1 | 0, $2_1 | 0);
     break block1;
    }
    $1_1 = HEAP32[$1_1 >> 2] | 0;
    HEAP32[($0_1 + 4 | 0) >> 2] = $3_1;
    HEAP32[$0_1 >> 2] = $1_1 + $2_1 | 0;
   }
   block2 : {
    $1_1 = HEAP32[($0_1 + 4 | 0) >> 2] | 0;
    if (!($1_1 & 3 | 0)) {
     break block2
    }
    $2_1 = $1_1 & -8 | 0;
    if ($2_1 >>> 0 <= ($4_1 + 16 | 0) >>> 0) {
     break block2
    }
    HEAP32[($0_1 + 4 | 0) >> 2] = $4_1 | ($1_1 & 1 | 0) | 0 | 2 | 0;
    $1_1 = $0_1 + $4_1 | 0;
    $4_1 = $2_1 - $4_1 | 0;
    HEAP32[($1_1 + 4 | 0) >> 2] = $4_1 | 3 | 0;
    $2_1 = $0_1 + $2_1 | 0;
    HEAP32[($2_1 + 4 | 0) >> 2] = HEAP32[($2_1 + 4 | 0) >> 2] | 0 | 1 | 0;
    $10($1_1 | 0, $4_1 | 0);
   }
   $3_1 = $0_1 + 8 | 0;
  }
  return $3_1 | 0;
 }
 
 function $13($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $2_1 = 0, $3_1 = 0, $4_1 = 0, i64toi32_i32$2 = 0, i64toi32_i32$0 = 0, $5_1 = 0, i64toi32_i32$1 = 0, $6_1 = 0, $7_1 = 0, i64toi32_i32$3 = 0, $8_1 = 0, $109 = 0, $114 = 0, $124 = 0;
  $4_1 = global$0 - 16 | 0;
  global$0 = $4_1;
  block5 : {
   block2 : {
    block4 : {
     block3 : {
      block : {
       $2_1 = HEAP32[($1_1 + 4 | 0) >> 2] | 0;
       if (!$2_1) {
        break block
       }
       $6_1 = HEAP32[$1_1 >> 2] | 0;
       $5_1 = $2_1 & 3 | 0;
       block1 : {
        if ($2_1 >>> 0 < 4 >>> 0) {
         $2_1 = 0;
         break block1;
        }
        $3_1 = $6_1 + 28 | 0;
        $8_1 = $2_1 & -4 | 0;
        $2_1 = 0;
        label : while (1) {
         $2_1 = (HEAP32[$3_1 >> 2] | 0) + ((HEAP32[($3_1 - 8 | 0) >> 2] | 0) + ((HEAP32[($3_1 - 16 | 0) >> 2] | 0) + ((HEAP32[($3_1 - 24 | 0) >> 2] | 0) + $2_1 | 0) | 0) | 0) | 0;
         $3_1 = $3_1 + 32 | 0;
         $7_1 = $7_1 + 4 | 0;
         if (($8_1 | 0) != ($7_1 | 0)) {
          continue label
         }
         break label;
        };
       }
       if ($5_1) {
        $3_1 = (($7_1 << 3 | 0) + $6_1 | 0) + 4 | 0;
        label1 : while (1) {
         $2_1 = (HEAP32[$3_1 >> 2] | 0) + $2_1 | 0;
         $3_1 = $3_1 + 8 | 0;
         $5_1 = $5_1 - 1 | 0;
         if ($5_1) {
          continue label1
         }
         break label1;
        };
       }
       if (HEAP32[($1_1 + 12 | 0) >> 2] | 0) {
        if (($2_1 | 0) < (0 | 0)) {
         break block
        }
        if (!(HEAP32[($6_1 + 4 | 0) >> 2] | 0) & $2_1 >>> 0 < 16 >>> 0 | 0) {
         break block
        }
        $2_1 = $2_1 << 1 | 0;
       }
       $5_1 = 0;
       if (($2_1 | 0) < (0 | 0)) {
        break block2
       }
       if ($2_1) {
        break block3
       }
      }
      $3_1 = 1;
      $2_1 = 0;
      break block4;
     }
     HEAPU8[1051101 >> 0] | 0;
     $5_1 = 1;
     $3_1 = $55($2_1 | 0, 1 | 0) | 0;
     if (!$3_1) {
      break block2
     }
    }
    HEAP32[($4_1 + 8 | 0) >> 2] = 0;
    HEAP32[($4_1 + 4 | 0) >> 2] = $3_1;
    HEAP32[$4_1 >> 2] = $2_1;
    if (!($9($4_1 | 0, 1050572 | 0, $1_1 | 0) | 0)) {
     break block5
    }
    $0_1 = global$0 + -64 | 0;
    global$0 = $0_1;
    HEAP32[($0_1 + 12 | 0) >> 2] = 86;
    HEAP32[($0_1 + 8 | 0) >> 2] = 1050728;
    HEAP32[($0_1 + 20 | 0) >> 2] = 1050712;
    HEAP32[($0_1 + 16 | 0) >> 2] = $4_1 + 15 | 0;
    HEAP32[($0_1 + 28 | 0) >> 2] = 2;
    HEAP32[($0_1 + 24 | 0) >> 2] = 1050876;
    i64toi32_i32$1 = $0_1;
    i64toi32_i32$0 = 0;
    HEAP32[($0_1 + 36 | 0) >> 2] = 2;
    HEAP32[($0_1 + 40 | 0) >> 2] = i64toi32_i32$0;
    i64toi32_i32$0 = 0;
    i64toi32_i32$2 = $0_1 + 16 | 0;
    i64toi32_i32$1 = 28;
    i64toi32_i32$3 = 0;
    i64toi32_i32$1 = i64toi32_i32$0 | i64toi32_i32$1 | 0;
    $109 = i64toi32_i32$2 | i64toi32_i32$3 | 0;
    i64toi32_i32$2 = $0_1;
    HEAP32[($0_1 + 56 | 0) >> 2] = $109;
    HEAP32[($0_1 + 60 | 0) >> 2] = i64toi32_i32$1;
    i64toi32_i32$1 = 0;
    i64toi32_i32$0 = $0_1 + 8 | 0;
    i64toi32_i32$2 = 29;
    i64toi32_i32$3 = 0;
    i64toi32_i32$2 = i64toi32_i32$1 | i64toi32_i32$2 | 0;
    $114 = i64toi32_i32$0 | i64toi32_i32$3 | 0;
    i64toi32_i32$0 = $0_1;
    HEAP32[($0_1 + 48 | 0) >> 2] = $114;
    HEAP32[($0_1 + 52 | 0) >> 2] = i64toi32_i32$2;
    HEAP32[($0_1 + 32 | 0) >> 2] = $0_1 + 48 | 0;
    $45($0_1 + 24 | 0 | 0, 1050840 | 0);
    wasm2js_trap();
   }
   $49($5_1 | 0, $2_1 | 0, 1050696 | 0);
   wasm2js_trap();
  }
  i64toi32_i32$1 = $4_1;
  i64toi32_i32$2 = HEAP32[$4_1 >> 2] | 0;
  i64toi32_i32$0 = HEAP32[($4_1 + 4 | 0) >> 2] | 0;
  $124 = i64toi32_i32$2;
  i64toi32_i32$2 = $0_1;
  HEAP32[$0_1 >> 2] = $124;
  HEAP32[($0_1 + 4 | 0) >> 2] = i64toi32_i32$0;
  HEAP32[($0_1 + 8 | 0) >> 2] = HEAP32[($4_1 + 8 | 0) >> 2] | 0;
  global$0 = $4_1 + 16 | 0;
 }
 
 function $14($0_1) {
  $0_1 = $0_1 | 0;
  var $1_1 = 0, $2_1 = 0, i64toi32_i32$1 = 0, i64toi32_i32$0 = 0, $7_1 = 0, $58_1 = 0, $82 = 0;
  $1_1 = global$0 - 80 | 0;
  global$0 = $1_1;
  $2_1 = $1_1 + 12 | 0;
  $19($2_1 | 0, 1049060 | 0, 28 | 0);
  HEAP32[($1_1 + 48 | 0) >> 2] = 1049024;
  i64toi32_i32$1 = $1_1;
  i64toi32_i32$0 = 0;
  HEAP32[($1_1 + 60 | 0) >> 2] = 1;
  HEAP32[($1_1 + 64 | 0) >> 2] = i64toi32_i32$0;
  HEAP32[($1_1 + 40 | 0) >> 2] = 1;
  HEAP32[($1_1 + 56 | 0) >> 2] = $1_1 + 36 | 0;
  HEAP32[($1_1 + 36 | 0) >> 2] = $2_1;
  HEAP32[($1_1 + 52 | 0) >> 2] = 2;
  $2_1 = $1_1 + 48 | 0;
  $13($1_1 + 24 | 0 | 0, $2_1 | 0);
  $19($2_1 | 0, 1048972 | 0, 27 | 0);
  block1 : {
   block : {
    if ((HEAP32[($1_1 + 56 | 0) >> 2] | 0 | 0) == (2 | 0)) {
     $7_1 = HEAP32[($1_1 + 52 | 0) >> 2] | 0;
     if ((HEAPU8[$7_1 >> 0] | 0 | ((HEAPU8[($7_1 + 1 | 0) >> 0] | 0) << 8 | 0) | 0 | 0) == (12406 | 0)) {
      break block
     }
    }
    $48($1_1 + 48 | 0 | 0);
    break block1;
   }
   $2_1 = $1_1 + 48 | 0;
   $48($2_1 | 0);
   HEAP32[($1_1 + 52 | 0) >> 2] = 2;
   HEAP32[($1_1 + 48 | 0) >> 2] = 1049100;
   i64toi32_i32$1 = $1_1;
   i64toi32_i32$0 = 0;
   HEAP32[($1_1 + 60 | 0) >> 2] = 1;
   HEAP32[($1_1 + 64 | 0) >> 2] = i64toi32_i32$0;
   HEAP32[($1_1 + 76 | 0) >> 2] = 1;
   HEAP32[($1_1 + 56 | 0) >> 2] = $1_1 + 72 | 0;
   HEAP32[($1_1 + 72 | 0) >> 2] = $1_1 + 12 | 0;
   $13($1_1 + 36 | 0 | 0, $2_1 | 0);
   $48($1_1 + 24 | 0 | 0);
   HEAP32[($1_1 + 32 | 0) >> 2] = HEAP32[($1_1 + 44 | 0) >> 2] | 0;
   i64toi32_i32$0 = HEAP32[($1_1 + 36 | 0) >> 2] | 0;
   i64toi32_i32$1 = HEAP32[($1_1 + 40 | 0) >> 2] | 0;
   $58_1 = i64toi32_i32$0;
   i64toi32_i32$0 = $1_1;
   HEAP32[($1_1 + 24 | 0) >> 2] = $58_1;
   HEAP32[($1_1 + 28 | 0) >> 2] = i64toi32_i32$1;
  }
  HEAP32[($1_1 + 52 | 0) >> 2] = 1;
  HEAP32[($1_1 + 48 | 0) >> 2] = 1049132;
  i64toi32_i32$0 = $1_1;
  i64toi32_i32$1 = 0;
  HEAP32[($1_1 + 60 | 0) >> 2] = 1;
  HEAP32[($1_1 + 64 | 0) >> 2] = i64toi32_i32$1;
  HEAP32[($1_1 + 76 | 0) >> 2] = 1;
  HEAP32[($1_1 + 56 | 0) >> 2] = $1_1 + 72 | 0;
  HEAP32[($1_1 + 72 | 0) >> 2] = $1_1 + 24 | 0;
  $2_1 = $1_1 + 36 | 0;
  $13($2_1 | 0, $1_1 + 48 | 0 | 0);
  $48($2_1 | 0);
  HEAP32[($0_1 + 8 | 0) >> 2] = HEAP32[($1_1 + 32 | 0) >> 2] | 0;
  i64toi32_i32$1 = HEAP32[($1_1 + 24 | 0) >> 2] | 0;
  i64toi32_i32$0 = HEAP32[($1_1 + 28 | 0) >> 2] | 0;
  $82 = i64toi32_i32$1;
  i64toi32_i32$1 = $0_1;
  HEAP32[i64toi32_i32$1 >> 2] = $82;
  HEAP32[(i64toi32_i32$1 + 4 | 0) >> 2] = i64toi32_i32$0;
  $48($1_1 + 12 | 0 | 0);
  global$0 = $1_1 + 80 | 0;
 }
 
 function $15($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $2_1 = 0, $3_1 = 0, $4_1 = 0, $5_1 = 0, wasm2js_i32$0 = 0, wasm2js_i32$1 = 0;
  $2_1 = HEAP32[($0_1 + 12 | 0) >> 2] | 0;
  block2 : {
   block3 : {
    if ($1_1 >>> 0 >= 256 >>> 0) {
     $3_1 = HEAP32[($0_1 + 24 | 0) >> 2] | 0;
     block1 : {
      block : {
       if (($0_1 | 0) == ($2_1 | 0)) {
        $2_1 = HEAP32[($0_1 + 20 | 0) >> 2] | 0;
        $1_1 = HEAP32[($0_1 + ($2_1 ? 20 : 16) | 0) >> 2] | 0;
        if ($1_1) {
         break block
        }
        $2_1 = 0;
        break block1;
       }
       $1_1 = HEAP32[($0_1 + 8 | 0) >> 2] | 0;
       HEAP32[($1_1 + 12 | 0) >> 2] = $2_1;
       HEAP32[($2_1 + 8 | 0) >> 2] = $1_1;
       break block1;
      }
      $4_1 = $2_1 ? $0_1 + 20 | 0 : $0_1 + 16 | 0;
      label : while (1) {
       $5_1 = $4_1;
       $2_1 = $1_1;
       $1_1 = HEAP32[($2_1 + 20 | 0) >> 2] | 0;
       $4_1 = $1_1 ? $2_1 + 20 | 0 : $2_1 + 16 | 0;
       $1_1 = HEAP32[($2_1 + ($1_1 ? 20 : 16) | 0) >> 2] | 0;
       if ($1_1) {
        continue label
       }
       break label;
      };
      HEAP32[$5_1 >> 2] = 0;
     }
     if (!$3_1) {
      break block2
     }
     $1_1 = ((HEAP32[($0_1 + 28 | 0) >> 2] | 0) << 2 | 0) + 1051160 | 0;
     if (($0_1 | 0) != (HEAP32[$1_1 >> 2] | 0 | 0)) {
      HEAP32[($3_1 + ((HEAP32[($3_1 + 16 | 0) >> 2] | 0 | 0) == ($0_1 | 0) ? 16 : 20) | 0) >> 2] = $2_1;
      if (!$2_1) {
       break block2
      }
      break block3;
     }
     HEAP32[$1_1 >> 2] = $2_1;
     if ($2_1) {
      break block3
     }
     (wasm2js_i32$0 = 1051572, wasm2js_i32$1 = (HEAP32[1051572 >> 2] | 0) & (__wasm_rotl_i32(-2 | 0, HEAP32[($0_1 + 28 | 0) >> 2] | 0 | 0) | 0) | 0), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
     break block2;
    }
    $0_1 = HEAP32[($0_1 + 8 | 0) >> 2] | 0;
    if (($0_1 | 0) != ($2_1 | 0)) {
     HEAP32[($0_1 + 12 | 0) >> 2] = $2_1;
     HEAP32[($2_1 + 8 | 0) >> 2] = $0_1;
     return;
    }
    (wasm2js_i32$0 = 1051568, wasm2js_i32$1 = (HEAP32[1051568 >> 2] | 0) & (__wasm_rotl_i32(-2 | 0, $1_1 >>> 3 | 0 | 0) | 0) | 0), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
    return;
   }
   HEAP32[($2_1 + 24 | 0) >> 2] = $3_1;
   $1_1 = HEAP32[($0_1 + 16 | 0) >> 2] | 0;
   if ($1_1) {
    HEAP32[($2_1 + 16 | 0) >> 2] = $1_1;
    HEAP32[($1_1 + 24 | 0) >> 2] = $2_1;
   }
   $0_1 = HEAP32[($0_1 + 20 | 0) >> 2] | 0;
   if (!$0_1) {
    break block2
   }
   HEAP32[($2_1 + 20 | 0) >> 2] = $0_1;
   HEAP32[($0_1 + 24 | 0) >> 2] = $2_1;
  }
 }
 
 function $16($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $2_1 = 0, $3_1 = 0, $4_1 = 0, $32_1 = 0;
  $2_1 = global$0 - 16 | 0;
  global$0 = $2_1;
  block1 : {
   if ($1_1 >>> 0 >= 128 >>> 0) {
    HEAP32[($2_1 + 12 | 0) >> 2] = 0;
    block : {
     if ($1_1 >>> 0 >= 2048 >>> 0) {
      if ($1_1 >>> 0 >= 65536 >>> 0) {
       $4_1 = $2_1 + 12 | 0 | 3 | 0;
       HEAP8[($2_1 + 12 | 0) >> 0] = $1_1 >>> 18 | 0 | 240 | 0;
       HEAP8[($2_1 + 14 | 0) >> 0] = ($1_1 >>> 6 | 0) & 63 | 0 | 128 | 0;
       HEAP8[($2_1 + 13 | 0) >> 0] = ($1_1 >>> 12 | 0) & 63 | 0 | 128 | 0;
       $32_1 = 4;
       break block;
      }
      $4_1 = $2_1 + 12 | 0 | 2 | 0;
      HEAP8[($2_1 + 12 | 0) >> 0] = $1_1 >>> 12 | 0 | 224 | 0;
      HEAP8[($2_1 + 13 | 0) >> 0] = ($1_1 >>> 6 | 0) & 63 | 0 | 128 | 0;
      $32_1 = 3;
      break block;
     }
     $4_1 = $2_1 + 12 | 0 | 1 | 0;
     HEAP8[($2_1 + 12 | 0) >> 0] = $1_1 >>> 6 | 0 | 192 | 0;
     $32_1 = 2;
    }
    $3_1 = $32_1;
    HEAP8[$4_1 >> 0] = $1_1 & 63 | 0 | 128 | 0;
    $1_1 = HEAP32[($0_1 + 8 | 0) >> 2] | 0;
    if ($3_1 >>> 0 > ((HEAP32[$0_1 >> 2] | 0) - $1_1 | 0) >>> 0) {
     $23($0_1 | 0, $1_1 | 0, $3_1 | 0);
     $1_1 = HEAP32[($0_1 + 8 | 0) >> 2] | 0;
    }
    $7((HEAP32[($0_1 + 4 | 0) >> 2] | 0) + $1_1 | 0 | 0, $2_1 + 12 | 0 | 0, $3_1 | 0) | 0;
    HEAP32[($0_1 + 8 | 0) >> 2] = $1_1 + $3_1 | 0;
    break block1;
   }
   $3_1 = HEAP32[($0_1 + 8 | 0) >> 2] | 0;
   if (($3_1 | 0) == (HEAP32[$0_1 >> 2] | 0 | 0)) {
    $24($0_1 | 0, 1050856 | 0)
   }
   HEAP32[($0_1 + 8 | 0) >> 2] = $3_1 + 1 | 0;
   HEAP8[((HEAP32[($0_1 + 4 | 0) >> 2] | 0) + $3_1 | 0) >> 0] = $1_1;
  }
  global$0 = $2_1 + 16 | 0;
  return 0 | 0;
 }
 
 function $17($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $2_1 = 0, $3_1 = 0, $32_1 = 0;
  $2_1 = global$0 - 16 | 0;
  global$0 = $2_1;
  block1 : {
   if ($1_1 >>> 0 >= 128 >>> 0) {
    HEAP32[($2_1 + 12 | 0) >> 2] = 0;
    block : {
     if ($1_1 >>> 0 >= 2048 >>> 0) {
      if ($1_1 >>> 0 >= 65536 >>> 0) {
       HEAP8[($2_1 + 15 | 0) >> 0] = $1_1 & 63 | 0 | 128 | 0;
       HEAP8[($2_1 + 12 | 0) >> 0] = $1_1 >>> 18 | 0 | 240 | 0;
       HEAP8[($2_1 + 14 | 0) >> 0] = ($1_1 >>> 6 | 0) & 63 | 0 | 128 | 0;
       HEAP8[($2_1 + 13 | 0) >> 0] = ($1_1 >>> 12 | 0) & 63 | 0 | 128 | 0;
       $32_1 = 4;
       break block;
      }
      HEAP8[($2_1 + 14 | 0) >> 0] = $1_1 & 63 | 0 | 128 | 0;
      HEAP8[($2_1 + 12 | 0) >> 0] = $1_1 >>> 12 | 0 | 224 | 0;
      HEAP8[($2_1 + 13 | 0) >> 0] = ($1_1 >>> 6 | 0) & 63 | 0 | 128 | 0;
      $32_1 = 3;
      break block;
     }
     HEAP8[($2_1 + 13 | 0) >> 0] = $1_1 & 63 | 0 | 128 | 0;
     HEAP8[($2_1 + 12 | 0) >> 0] = $1_1 >>> 6 | 0 | 192 | 0;
     $32_1 = 2;
    }
    $1_1 = $32_1;
    $3_1 = HEAP32[($0_1 + 8 | 0) >> 2] | 0;
    if ($1_1 >>> 0 > ((HEAP32[$0_1 >> 2] | 0) - $3_1 | 0) >>> 0) {
     $21($0_1 | 0, $3_1 | 0, $1_1 | 0);
     $3_1 = HEAP32[($0_1 + 8 | 0) >> 2] | 0;
    }
    $7((HEAP32[($0_1 + 4 | 0) >> 2] | 0) + $3_1 | 0 | 0, $2_1 + 12 | 0 | 0, $1_1 | 0) | 0;
    HEAP32[($0_1 + 8 | 0) >> 2] = $1_1 + $3_1 | 0;
    break block1;
   }
   $3_1 = HEAP32[($0_1 + 8 | 0) >> 2] | 0;
   if (($3_1 | 0) == (HEAP32[$0_1 >> 2] | 0 | 0)) {
    $24($0_1 | 0, 1050072 | 0)
   }
   HEAP8[((HEAP32[($0_1 + 4 | 0) >> 2] | 0) + $3_1 | 0) >> 0] = $1_1;
   HEAP32[($0_1 + 8 | 0) >> 2] = $3_1 + 1 | 0;
  }
  global$0 = $2_1 + 16 | 0;
  return 0 | 0;
 }
 
 function $18($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $2_1 = 0, $3_1 = 0, $4_1 = 0, $10_1 = 0, $5_1 = 0, $7_1 = 0;
  HEAP32[($0_1 + 16 | 0) >> 2] = 0;
  HEAP32[($0_1 + 20 | 0) >> 2] = 0;
  $7_1 = $0_1;
  block : {
   $10_1 = 0;
   if ($1_1 >>> 0 < 256 >>> 0) {
    break block
   }
   $10_1 = 31;
   if ($1_1 >>> 0 > 16777215 >>> 0) {
    break block
   }
   $3_1 = Math_clz32($1_1 >>> 8 | 0);
   $10_1 = ((($1_1 >>> (6 - $3_1 | 0) | 0) & 1 | 0) - ($3_1 << 1 | 0) | 0) + 62 | 0;
  }
  $2_1 = $10_1;
  HEAP32[($7_1 + 28 | 0) >> 2] = $2_1;
  $4_1 = ($2_1 << 2 | 0) + 1051160 | 0;
  $3_1 = 1 << $2_1 | 0;
  if (!($3_1 & (HEAP32[1051572 >> 2] | 0) | 0)) {
   HEAP32[$4_1 >> 2] = $0_1;
   HEAP32[($0_1 + 24 | 0) >> 2] = $4_1;
   HEAP32[($0_1 + 12 | 0) >> 2] = $0_1;
   HEAP32[($0_1 + 8 | 0) >> 2] = $0_1;
   HEAP32[1051572 >> 2] = HEAP32[1051572 >> 2] | 0 | $3_1 | 0;
   return;
  }
  block2 : {
   block1 : {
    $3_1 = HEAP32[$4_1 >> 2] | 0;
    if (($1_1 | 0) == ((HEAP32[($3_1 + 4 | 0) >> 2] | 0) & -8 | 0 | 0)) {
     $2_1 = $3_1;
     break block1;
    }
    $5_1 = $1_1 << (($2_1 | 0) != (31 | 0) ? 25 - ($2_1 >>> 1 | 0) | 0 : 0) | 0;
    label : while (1) {
     $4_1 = ($3_1 + (($5_1 >>> 29 | 0) & 4 | 0) | 0) + 16 | 0;
     $2_1 = HEAP32[$4_1 >> 2] | 0;
     if (!$2_1) {
      break block2
     }
     $5_1 = $5_1 << 1 | 0;
     $3_1 = $2_1;
     if (((HEAP32[($2_1 + 4 | 0) >> 2] | 0) & -8 | 0 | 0) != ($1_1 | 0)) {
      continue label
     }
     break label;
    };
   }
   $1_1 = HEAP32[($2_1 + 8 | 0) >> 2] | 0;
   HEAP32[($1_1 + 12 | 0) >> 2] = $0_1;
   HEAP32[($2_1 + 8 | 0) >> 2] = $0_1;
   HEAP32[($0_1 + 24 | 0) >> 2] = 0;
   HEAP32[($0_1 + 12 | 0) >> 2] = $2_1;
   HEAP32[($0_1 + 8 | 0) >> 2] = $1_1;
   return;
  }
  HEAP32[$4_1 >> 2] = $0_1;
  HEAP32[($0_1 + 24 | 0) >> 2] = $3_1;
  HEAP32[($0_1 + 12 | 0) >> 2] = $0_1;
  HEAP32[($0_1 + 8 | 0) >> 2] = $0_1;
 }
 
 function $19($0_1, $1_1, $2_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  var $3_1 = 0, $4_1 = 0, $5_1 = 0, i64toi32_i32$0 = 0, i64toi32_i32$1 = 0, $60_1 = 0, $94 = 0;
  $3_1 = global$0 - 48 | 0;
  global$0 = $3_1;
  $5_1 = $3_1 + 36 | 0;
  $28($5_1 | 0, $2_1 | 0);
  $4_1 = HEAP32[($3_1 + 40 | 0) >> 2] | 0;
  block1 : {
   if ((HEAP32[($3_1 + 36 | 0) >> 2] | 0 | 0) != (1 | 0)) {
    $1_1 = $7(HEAP32[($3_1 + 44 | 0) >> 2] | 0 | 0, $1_1 | 0, $2_1 | 0) | 0;
    HEAP32[($3_1 + 44 | 0) >> 2] = $2_1;
    HEAP32[($3_1 + 40 | 0) >> 2] = $1_1;
    HEAP32[($3_1 + 36 | 0) >> 2] = $4_1;
    $33($3_1 + 16 | 0 | 0, $5_1 | 0, 1048692 | 0);
    $2_1 = fimport$0(HEAP32[($3_1 + 16 | 0) >> 2] | 0 | 0, HEAP32[($3_1 + 20 | 0) >> 2] | 0 | 0) | 0;
    fimport$1($3_1 + 8 | 0 | 0, $2_1 | 0);
    block2 : {
     block : {
      $5_1 = HEAP32[($3_1 + 8 | 0) >> 2] | 0;
      if ($5_1) {
       $4_1 = HEAP32[($3_1 + 12 | 0) >> 2] | 0;
       $1_1 = global$0 - 32 | 0;
       global$0 = $1_1;
       HEAP32[($1_1 + 28 | 0) >> 2] = $4_1;
       HEAP32[($1_1 + 24 | 0) >> 2] = $5_1;
       HEAP32[($1_1 + 20 | 0) >> 2] = $4_1;
       $33($1_1 + 8 | 0 | 0, $1_1 + 20 | 0 | 0, 1049908 | 0);
       i64toi32_i32$0 = HEAP32[($1_1 + 8 | 0) >> 2] | 0;
       i64toi32_i32$1 = HEAP32[($1_1 + 12 | 0) >> 2] | 0;
       $60_1 = i64toi32_i32$0;
       i64toi32_i32$0 = $3_1;
       HEAP32[$3_1 >> 2] = $60_1;
       HEAP32[($3_1 + 4 | 0) >> 2] = i64toi32_i32$1;
       global$0 = $1_1 + 32 | 0;
       $4_1 = HEAP32[$3_1 >> 2] | 0;
       $1_1 = $3_1 + 24 | 0;
       $5_1 = HEAP32[($3_1 + 4 | 0) >> 2] | 0;
       HEAP32[($1_1 + 8 | 0) >> 2] = $5_1;
       HEAP32[($1_1 + 4 | 0) >> 2] = $4_1;
       HEAP32[$1_1 >> 2] = $5_1;
       if ((HEAP32[($3_1 + 24 | 0) >> 2] | 0 | 0) != (-2147483648 | 0)) {
        break block
       }
      }
      $28($3_1 + 36 | 0 | 0, 0 | 0);
      $1_1 = HEAP32[($3_1 + 40 | 0) >> 2] | 0;
      if ((HEAP32[($3_1 + 36 | 0) >> 2] | 0 | 0) == (1 | 0)) {
       break block1
      }
      $4_1 = HEAP32[($3_1 + 44 | 0) >> 2] | 0;
      HEAP32[($0_1 + 8 | 0) >> 2] = 0;
      HEAP32[($0_1 + 4 | 0) >> 2] = $4_1;
      HEAP32[$0_1 >> 2] = $1_1;
      break block2;
     }
     i64toi32_i32$1 = HEAP32[($3_1 + 24 | 0) >> 2] | 0;
     i64toi32_i32$0 = HEAP32[($3_1 + 28 | 0) >> 2] | 0;
     $94 = i64toi32_i32$1;
     i64toi32_i32$1 = $0_1;
     HEAP32[$0_1 >> 2] = $94;
     HEAP32[($0_1 + 4 | 0) >> 2] = i64toi32_i32$0;
     HEAP32[($0_1 + 8 | 0) >> 2] = HEAP32[($3_1 + 32 | 0) >> 2] | 0;
    }
    if ($2_1 >>> 0 >= 132 >>> 0) {
     fimport$2($2_1 | 0)
    }
    global$0 = $3_1 + 48 | 0;
    return;
   }
   $49($4_1 | 0, HEAP32[($3_1 + 44 | 0) >> 2] | 0 | 0, 1048824 | 0);
   wasm2js_trap();
  }
  $49($1_1 | 0, HEAP32[($3_1 + 44 | 0) >> 2] | 0 | 0, 1048824 | 0);
  wasm2js_trap();
 }
 
 function $20($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var i64toi32_i32$0 = 0, i64toi32_i32$1 = 0, $2_1 = 0, $3_1 = 0, i64toi32_i32$2 = 0, $5_1 = 0, $4_1 = 0, $5$hi = 0, $24_1 = 0, $29_1 = 0, $32_1 = 0, $71 = 0;
  $2_1 = global$0 + -64 | 0;
  global$0 = $2_1;
  if ((HEAP32[$1_1 >> 2] | 0 | 0) == (-2147483648 | 0)) {
   $3_1 = HEAP32[($1_1 + 12 | 0) >> 2] | 0;
   $4_1 = $2_1 + 36 | 0;
   HEAP32[$4_1 >> 2] = 0;
   i64toi32_i32$1 = $2_1;
   i64toi32_i32$0 = 1;
   HEAP32[(i64toi32_i32$1 + 28 | 0) >> 2] = 0;
   HEAP32[(i64toi32_i32$1 + 32 | 0) >> 2] = i64toi32_i32$0;
   $3_1 = HEAP32[$3_1 >> 2] | 0;
   i64toi32_i32$2 = $3_1 + 8 | 0;
   i64toi32_i32$0 = HEAP32[i64toi32_i32$2 >> 2] | 0;
   i64toi32_i32$1 = HEAP32[(i64toi32_i32$2 + 4 | 0) >> 2] | 0;
   $24_1 = i64toi32_i32$0;
   i64toi32_i32$0 = $2_1 + 48 | 0;
   HEAP32[i64toi32_i32$0 >> 2] = $24_1;
   HEAP32[(i64toi32_i32$0 + 4 | 0) >> 2] = i64toi32_i32$1;
   i64toi32_i32$2 = $3_1 + 16 | 0;
   i64toi32_i32$1 = HEAP32[i64toi32_i32$2 >> 2] | 0;
   i64toi32_i32$0 = HEAP32[(i64toi32_i32$2 + 4 | 0) >> 2] | 0;
   $29_1 = i64toi32_i32$1;
   i64toi32_i32$1 = $2_1 + 56 | 0;
   HEAP32[i64toi32_i32$1 >> 2] = $29_1;
   HEAP32[(i64toi32_i32$1 + 4 | 0) >> 2] = i64toi32_i32$0;
   i64toi32_i32$2 = $3_1;
   i64toi32_i32$0 = HEAP32[i64toi32_i32$2 >> 2] | 0;
   i64toi32_i32$1 = HEAP32[(i64toi32_i32$2 + 4 | 0) >> 2] | 0;
   $32_1 = i64toi32_i32$0;
   i64toi32_i32$0 = $2_1;
   HEAP32[(i64toi32_i32$0 + 40 | 0) >> 2] = $32_1;
   HEAP32[(i64toi32_i32$0 + 44 | 0) >> 2] = i64toi32_i32$1;
   $9(i64toi32_i32$0 + 28 | 0 | 0, 1050180 | 0, i64toi32_i32$0 + 40 | 0 | 0) | 0;
   $3_1 = HEAP32[$4_1 >> 2] | 0;
   HEAP32[(i64toi32_i32$0 + 24 | 0) >> 2] = $3_1;
   i64toi32_i32$2 = i64toi32_i32$0;
   i64toi32_i32$1 = HEAP32[(i64toi32_i32$0 + 28 | 0) >> 2] | 0;
   i64toi32_i32$0 = HEAP32[(i64toi32_i32$0 + 32 | 0) >> 2] | 0;
   $5_1 = i64toi32_i32$1;
   $5$hi = i64toi32_i32$0;
   i64toi32_i32$1 = $2_1;
   HEAP32[(i64toi32_i32$1 + 16 | 0) >> 2] = $5_1;
   HEAP32[(i64toi32_i32$1 + 20 | 0) >> 2] = i64toi32_i32$0;
   HEAP32[($1_1 + 8 | 0) >> 2] = $3_1;
   i64toi32_i32$1 = $1_1;
   HEAP32[i64toi32_i32$1 >> 2] = $5_1;
   HEAP32[(i64toi32_i32$1 + 4 | 0) >> 2] = i64toi32_i32$0;
  }
  i64toi32_i32$2 = $1_1;
  i64toi32_i32$0 = HEAP32[$1_1 >> 2] | 0;
  i64toi32_i32$1 = HEAP32[($1_1 + 4 | 0) >> 2] | 0;
  $5_1 = i64toi32_i32$0;
  $5$hi = i64toi32_i32$1;
  i64toi32_i32$0 = $1_1;
  i64toi32_i32$1 = 1;
  HEAP32[i64toi32_i32$0 >> 2] = 0;
  HEAP32[(i64toi32_i32$0 + 4 | 0) >> 2] = i64toi32_i32$1;
  $3_1 = $2_1 + 8 | 0;
  $1_1 = i64toi32_i32$0 + 8 | 0;
  HEAP32[$3_1 >> 2] = HEAP32[$1_1 >> 2] | 0;
  HEAP32[$1_1 >> 2] = 0;
  HEAPU8[1051101 >> 0] | 0;
  i64toi32_i32$1 = $5$hi;
  i64toi32_i32$0 = $2_1;
  HEAP32[i64toi32_i32$0 >> 2] = $5_1;
  HEAP32[(i64toi32_i32$0 + 4 | 0) >> 2] = i64toi32_i32$1;
  $1_1 = $55(12 | 0, 4 | 0) | 0;
  if (!$1_1) {
   $69(4 | 0, 12 | 0);
   wasm2js_trap();
  }
  i64toi32_i32$2 = $2_1;
  i64toi32_i32$1 = HEAP32[$2_1 >> 2] | 0;
  i64toi32_i32$0 = HEAP32[($2_1 + 4 | 0) >> 2] | 0;
  $71 = i64toi32_i32$1;
  i64toi32_i32$1 = $1_1;
  HEAP32[i64toi32_i32$1 >> 2] = $71;
  HEAP32[(i64toi32_i32$1 + 4 | 0) >> 2] = i64toi32_i32$0;
  HEAP32[(i64toi32_i32$1 + 8 | 0) >> 2] = HEAP32[$3_1 >> 2] | 0;
  HEAP32[($0_1 + 4 | 0) >> 2] = 1050476;
  HEAP32[$0_1 >> 2] = i64toi32_i32$1;
  global$0 = $2_1 - -64 | 0;
 }
 
 function $21($0_1, $1_1, $2_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  var $3_1 = 0, $4_1 = 0, i64toi32_i32$4 = 0, i64toi32_i32$0 = 0, i64toi32_i32$1 = 0, $5_1 = 0, i64toi32_i32$3 = 0, $16_1 = 0, $6_1 = 0, $50_1 = 0, $7_1 = 0, $7$hi = 0, i64toi32_i32$2 = 0, $41_1 = 0;
  $3_1 = global$0 - 32 | 0;
  global$0 = $3_1;
  block1 : {
   block : {
    $2_1 = $1_1 + $2_1 | 0;
    if ($1_1 >>> 0 > $2_1 >>> 0) {
     $1_1 = 0;
     break block;
    }
    $1_1 = 0;
    $5_1 = HEAP32[$0_1 >> 2] | 0;
    $4_1 = $5_1 << 1 | 0;
    $2_1 = $2_1 >>> 0 < $4_1 >>> 0 ? $4_1 : $2_1;
    $4_1 = $2_1 >>> 0 < 8 >>> 0 ? 8 : $2_1;
    i64toi32_i32$0 = 0;
    $7_1 = $4_1;
    $7$hi = i64toi32_i32$0;
    i64toi32_i32$2 = $4_1;
    i64toi32_i32$1 = 0;
    i64toi32_i32$3 = 32;
    i64toi32_i32$4 = i64toi32_i32$3 & 31 | 0;
    if (32 >>> 0 <= (i64toi32_i32$3 & 63 | 0) >>> 0) {
     i64toi32_i32$1 = 0;
     $16_1 = i64toi32_i32$0 >>> i64toi32_i32$4 | 0;
    } else {
     i64toi32_i32$1 = i64toi32_i32$0 >>> i64toi32_i32$4 | 0;
     $16_1 = (((1 << i64toi32_i32$4 | 0) - 1 | 0) & i64toi32_i32$0 | 0) << (32 - i64toi32_i32$4 | 0) | 0 | (i64toi32_i32$2 >>> i64toi32_i32$4 | 0) | 0;
    }
    if (!!($16_1 | i64toi32_i32$1 | 0)) {
     break block
    }
    i64toi32_i32$1 = $7$hi;
    $6_1 = $7_1;
    if ($6_1 >>> 0 > 2147483647 >>> 0) {
     break block
    }
    $41_1 = $3_1;
    if ($5_1) {
     HEAP32[($3_1 + 28 | 0) >> 2] = $5_1;
     HEAP32[($3_1 + 20 | 0) >> 2] = HEAP32[($0_1 + 4 | 0) >> 2] | 0;
     $50_1 = 1;
    } else {
     $50_1 = 0
    }
    HEAP32[($41_1 + 24 | 0) >> 2] = $50_1;
    $30($3_1 + 8 | 0 | 0, $6_1 | 0, $3_1 + 20 | 0 | 0);
    if ((HEAP32[($3_1 + 8 | 0) >> 2] | 0 | 0) != (1 | 0)) {
     break block1
    }
    $2_1 = HEAP32[($3_1 + 16 | 0) >> 2] | 0;
    $1_1 = HEAP32[($3_1 + 12 | 0) >> 2] | 0;
   }
   $49($1_1 | 0, $2_1 | 0, 1050164 | 0);
   wasm2js_trap();
  }
  $1_1 = HEAP32[($3_1 + 12 | 0) >> 2] | 0;
  HEAP32[$0_1 >> 2] = $4_1;
  HEAP32[($0_1 + 4 | 0) >> 2] = $1_1;
  global$0 = $3_1 + 32 | 0;
 }
 
 function $22($0_1, $1_1, $2_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  var $3_1 = 0, $4_1 = 0, $5_1 = 0, $6_1 = 0;
  $3_1 = global$0 + -64 | 0;
  global$0 = $3_1;
  $3_1 = $11($3_1 | 0, 64 | 0) | 0;
  $5_1 = HEAP32[($0_1 + 80 | 0) >> 2] | 0;
  $4_1 = $5_1 + ($2_1 << 3 | 0) | 0;
  HEAP32[($0_1 + 80 | 0) >> 2] = $4_1;
  HEAP32[($0_1 + 84 | 0) >> 2] = ((HEAP32[($0_1 + 84 | 0) >> 2] | 0) + ($2_1 >>> 29 | 0) | 0) + ($4_1 >>> 0 < $5_1 >>> 0) | 0;
  if ($2_1) {
   $4_1 = $1_1 + $2_1 | 0;
   $6_1 = $0_1 - -64 | 0;
   $2_1 = ($5_1 >>> 3 | 0) & 63 | 0;
   label1 : while (1) {
    HEAP8[($0_1 + $2_1 | 0) >> 0] = HEAPU8[$1_1 >> 0] | 0;
    $2_1 = $2_1 + 1 | 0;
    if (($2_1 | 0) == (64 | 0)) {
     $2_1 = 0;
     label : while (1) {
      HEAP32[($2_1 + $3_1 | 0) >> 2] = HEAP32[($0_1 + $2_1 | 0) >> 2] | 0;
      $2_1 = $2_1 + 4 | 0;
      if (($2_1 | 0) != (64 | 0)) {
       continue label
      }
      break label;
     };
     $2($6_1 | 0, $3_1 | 0);
     $2_1 = 0;
    }
    $1_1 = $1_1 + 1 | 0;
    if (($1_1 | 0) != ($4_1 | 0)) {
     continue label1
    }
    break label1;
   };
  }
  global$0 = $3_1 - -64 | 0;
 }
 
 function $23($0_1, $1_1, $2_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  var $3_1 = 0, $4_1 = 0, $14_1 = 0, $43_1 = 0, $33_1 = 0;
  $3_1 = global$0 - 32 | 0;
  global$0 = $3_1;
  block1 : {
   block : {
    $2_1 = $1_1 + $2_1 | 0;
    $14_1 = 0;
    if ($1_1 >>> 0 > $2_1 >>> 0) {
     break block
    }
    $1_1 = HEAP32[$0_1 >> 2] | 0;
    $4_1 = $1_1 << 1 | 0;
    $2_1 = $2_1 >>> 0 < $4_1 >>> 0 ? $4_1 : $2_1;
    $4_1 = $2_1 >>> 0 <= 8 >>> 0 ? 8 : $2_1;
    $14_1 = 0;
    if (($4_1 | 0) < (0 | 0)) {
     break block
    }
    $2_1 = 0;
    $33_1 = $3_1;
    if ($1_1) {
     HEAP32[($3_1 + 28 | 0) >> 2] = $1_1;
     HEAP32[($3_1 + 20 | 0) >> 2] = HEAP32[($0_1 + 4 | 0) >> 2] | 0;
     $43_1 = 1;
    } else {
     $43_1 = $2_1
    }
    HEAP32[($33_1 + 24 | 0) >> 2] = $43_1;
    $30($3_1 + 8 | 0 | 0, $4_1 | 0, $3_1 + 20 | 0 | 0);
    if ((HEAP32[($3_1 + 8 | 0) >> 2] | 0 | 0) != (1 | 0)) {
     break block1
    }
    $0_1 = HEAP32[($3_1 + 16 | 0) >> 2] | 0;
    $14_1 = HEAP32[($3_1 + 12 | 0) >> 2] | 0;
   }
   $49($14_1 | 0, $0_1 | 0, 1050652 | 0);
   wasm2js_trap();
  }
  $1_1 = HEAP32[($3_1 + 12 | 0) >> 2] | 0;
  HEAP32[$0_1 >> 2] = $4_1;
  HEAP32[($0_1 + 4 | 0) >> 2] = $1_1;
  global$0 = $3_1 + 32 | 0;
 }
 
 function $24($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $2_1 = 0, $3_1 = 0, $4_1 = 0, $5_1 = 0, $41_1 = 0, $31_1 = 0;
  $2_1 = global$0 - 32 | 0;
  global$0 = $2_1;
  $4_1 = HEAP32[$0_1 >> 2] | 0;
  if (($4_1 | 0) == (-1 | 0)) {
   $49(0 | 0, 0 | 0, $1_1 | 0);
   wasm2js_trap();
  }
  $3_1 = $4_1 << 1 | 0;
  $5_1 = $4_1 + 1 | 0;
  $3_1 = $3_1 >>> 0 > $5_1 >>> 0 ? $3_1 : $5_1;
  $3_1 = $3_1 >>> 0 <= 8 >>> 0 ? 8 : $3_1;
  if (($3_1 | 0) < (0 | 0)) {
   $49(0 | 0, 0 | 0, $1_1 | 0);
   wasm2js_trap();
  }
  $5_1 = 0;
  $31_1 = $2_1;
  if ($4_1) {
   HEAP32[($2_1 + 28 | 0) >> 2] = $4_1;
   HEAP32[($2_1 + 20 | 0) >> 2] = HEAP32[($0_1 + 4 | 0) >> 2] | 0;
   $41_1 = 1;
  } else {
   $41_1 = $5_1
  }
  HEAP32[($31_1 + 24 | 0) >> 2] = $41_1;
  $30($2_1 + 8 | 0 | 0, $3_1 | 0, $2_1 + 20 | 0 | 0);
  if ((HEAP32[($2_1 + 8 | 0) >> 2] | 0 | 0) == (1 | 0)) {
   $49(HEAP32[($2_1 + 12 | 0) >> 2] | 0 | 0, HEAP32[($2_1 + 16 | 0) >> 2] | 0 | 0, $1_1 | 0);
   wasm2js_trap();
  }
  $1_1 = HEAP32[($2_1 + 12 | 0) >> 2] | 0;
  HEAP32[$0_1 >> 2] = $3_1;
  HEAP32[($0_1 + 4 | 0) >> 2] = $1_1;
  global$0 = $2_1 + 32 | 0;
 }
 
 function $25($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var i64toi32_i32$0 = 0, i64toi32_i32$1 = 0, i64toi32_i32$2 = 0, $2_1 = 0, $3_1 = 0, $4_1 = 0, $5_1 = 0, $24_1 = 0, $29_1 = 0, $32_1 = 0;
  $2_1 = global$0 - 48 | 0;
  global$0 = $2_1;
  if ((HEAP32[$1_1 >> 2] | 0 | 0) == (-2147483648 | 0)) {
   $3_1 = HEAP32[($1_1 + 12 | 0) >> 2] | 0;
   $4_1 = $2_1 + 20 | 0;
   HEAP32[$4_1 >> 2] = 0;
   i64toi32_i32$1 = $2_1;
   i64toi32_i32$0 = 1;
   HEAP32[(i64toi32_i32$1 + 12 | 0) >> 2] = 0;
   HEAP32[(i64toi32_i32$1 + 16 | 0) >> 2] = i64toi32_i32$0;
   $3_1 = HEAP32[$3_1 >> 2] | 0;
   i64toi32_i32$2 = $3_1 + 8 | 0;
   i64toi32_i32$0 = HEAP32[i64toi32_i32$2 >> 2] | 0;
   i64toi32_i32$1 = HEAP32[(i64toi32_i32$2 + 4 | 0) >> 2] | 0;
   $24_1 = i64toi32_i32$0;
   i64toi32_i32$0 = $2_1 + 32 | 0;
   HEAP32[i64toi32_i32$0 >> 2] = $24_1;
   HEAP32[(i64toi32_i32$0 + 4 | 0) >> 2] = i64toi32_i32$1;
   i64toi32_i32$2 = $3_1 + 16 | 0;
   i64toi32_i32$1 = HEAP32[i64toi32_i32$2 >> 2] | 0;
   i64toi32_i32$0 = HEAP32[(i64toi32_i32$2 + 4 | 0) >> 2] | 0;
   $29_1 = i64toi32_i32$1;
   i64toi32_i32$1 = $2_1 + 40 | 0;
   HEAP32[i64toi32_i32$1 >> 2] = $29_1;
   HEAP32[(i64toi32_i32$1 + 4 | 0) >> 2] = i64toi32_i32$0;
   i64toi32_i32$2 = $3_1;
   i64toi32_i32$0 = HEAP32[i64toi32_i32$2 >> 2] | 0;
   i64toi32_i32$1 = HEAP32[(i64toi32_i32$2 + 4 | 0) >> 2] | 0;
   $32_1 = i64toi32_i32$0;
   i64toi32_i32$0 = $2_1;
   HEAP32[(i64toi32_i32$0 + 24 | 0) >> 2] = $32_1;
   HEAP32[(i64toi32_i32$0 + 28 | 0) >> 2] = i64toi32_i32$1;
   $9(i64toi32_i32$0 + 12 | 0 | 0, 1050180 | 0, i64toi32_i32$0 + 24 | 0 | 0) | 0;
   $3_1 = HEAP32[$4_1 >> 2] | 0;
   HEAP32[(i64toi32_i32$0 + 8 | 0) >> 2] = $3_1;
   i64toi32_i32$2 = i64toi32_i32$0;
   i64toi32_i32$1 = HEAP32[(i64toi32_i32$0 + 12 | 0) >> 2] | 0;
   i64toi32_i32$0 = HEAP32[(i64toi32_i32$0 + 16 | 0) >> 2] | 0;
   $5_1 = i64toi32_i32$1;
   i64toi32_i32$1 = $2_1;
   HEAP32[i64toi32_i32$1 >> 2] = $5_1;
   HEAP32[(i64toi32_i32$1 + 4 | 0) >> 2] = i64toi32_i32$0;
   HEAP32[($1_1 + 8 | 0) >> 2] = $3_1;
   i64toi32_i32$1 = $1_1;
   HEAP32[i64toi32_i32$1 >> 2] = $5_1;
   HEAP32[(i64toi32_i32$1 + 4 | 0) >> 2] = i64toi32_i32$0;
  }
  HEAP32[($0_1 + 4 | 0) >> 2] = 1050476;
  HEAP32[$0_1 >> 2] = $1_1;
  global$0 = $2_1 + 48 | 0;
 }
 
 function $26($0_1, $1_1, $2_1, $3_1, $4_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  $3_1 = $3_1 | 0;
  $4_1 = $4_1 | 0;
  var $5_1 = 0, $6_1 = 0, $15_1 = 0, $62_1 = 0, i64toi32_i32$1 = 0;
  $5_1 = global$0 - 32 | 0;
  global$0 = $5_1;
  $6_1 = HEAP32[1051156 >> 2] | 0;
  HEAP32[1051156 >> 2] = $6_1 + 1 | 0;
  block1 : {
   block : {
    $15_1 = 0;
    if (($6_1 | 0) < (0 | 0)) {
     break block
    }
    $15_1 = 1;
    if (HEAPU8[1051616 >> 0] | 0) {
     break block
    }
    HEAP8[1051616 >> 0] = 1;
    HEAP32[1051612 >> 2] = (HEAP32[1051612 >> 2] | 0) + 1 | 0;
    $15_1 = 2;
   }
   $6_1 = $15_1 & 255 | 0;
   if (($6_1 | 0) != (2 | 0)) {
    if (!($6_1 & 1 | 0)) {
     break block1
    }
    FUNCTION_TABLE[HEAP32[($1_1 + 24 | 0) >> 2] | 0 | 0]($5_1 + 8 | 0, $0_1);
    wasm2js_trap();
   }
   $6_1 = HEAP32[1051144 >> 2] | 0;
   if (($6_1 | 0) < (0 | 0)) {
    break block1
   }
   HEAP32[1051144 >> 2] = $6_1 + 1 | 0;
   if (HEAP32[1051148 >> 2] | 0) {
    FUNCTION_TABLE[HEAP32[($1_1 + 20 | 0) >> 2] | 0 | 0]($5_1, $0_1);
    HEAP8[($5_1 + 29 | 0) >> 0] = $4_1;
    HEAP8[($5_1 + 28 | 0) >> 0] = $3_1;
    HEAP32[($5_1 + 24 | 0) >> 2] = $2_1;
    i64toi32_i32$1 = HEAP32[($5_1 + 4 | 0) >> 2] | 0;
    HEAP32[($5_1 + 16 | 0) >> 2] = HEAP32[$5_1 >> 2] | 0;
    HEAP32[($5_1 + 20 | 0) >> 2] = i64toi32_i32$1;
    FUNCTION_TABLE[HEAP32[((HEAP32[1051152 >> 2] | 0) + 20 | 0) >> 2] | 0 | 0](HEAP32[1051148 >> 2] | 0, $5_1 + 16 | 0);
    $62_1 = (HEAP32[1051144 >> 2] | 0) - 1 | 0;
   } else {
    $62_1 = $6_1
   }
   HEAP32[1051144 >> 2] = $62_1;
   HEAP8[1051616 >> 0] = 0;
   if (!$3_1) {
    break block1
   }
   wasm2js_trap();
  }
  wasm2js_trap();
 }
 
 function $27($0_1) {
  $0_1 = $0_1 | 0;
  var $1_1 = 0, $2_1 = 0, i64toi32_i32$0 = 0, $3_1 = 0, $20_1 = 0;
  $1_1 = global$0 + -64 | 0;
  global$0 = $1_1;
  $2_1 = $1_1 + 8 | 0;
  $19($2_1 | 0, 1048999 | 0, 24 | 0);
  HEAP32[($1_1 + 36 | 0) >> 2] = 2;
  HEAP32[($1_1 + 32 | 0) >> 2] = 1049024;
  i64toi32_i32$0 = 0;
  HEAP32[($1_1 + 44 | 0) >> 2] = 1;
  HEAP32[($1_1 + 48 | 0) >> 2] = i64toi32_i32$0;
  HEAP32[($1_1 + 24 | 0) >> 2] = 1;
  $3_1 = $1_1 + 20 | 0;
  HEAP32[($1_1 + 40 | 0) >> 2] = $3_1;
  HEAP32[($1_1 + 20 | 0) >> 2] = $2_1;
  $20_1 = $0_1;
  $0_1 = $1_1 + 32 | 0;
  $13($20_1 | 0, $0_1 | 0);
  HEAP32[($1_1 + 36 | 0) >> 2] = 1;
  HEAP32[($1_1 + 32 | 0) >> 2] = 1049052;
  i64toi32_i32$0 = 0;
  HEAP32[($1_1 + 44 | 0) >> 2] = 1;
  HEAP32[($1_1 + 48 | 0) >> 2] = i64toi32_i32$0;
  HEAP32[($1_1 + 60 | 0) >> 2] = 1;
  HEAP32[($1_1 + 40 | 0) >> 2] = $1_1 + 56 | 0;
  HEAP32[($1_1 + 56 | 0) >> 2] = $2_1;
  $13($3_1 | 0, $0_1 | 0);
  $48($3_1 | 0);
  $48($2_1 | 0);
  global$0 = $1_1 - -64 | 0;
 }
 
 function $28($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var i64toi32_i32$4 = 0, i64toi32_i32$0 = 0, $2_1 = 0, $19_1 = 0, i64toi32_i32$1 = 0, i64toi32_i32$3 = 0, $13_1 = 0, $3_1 = 0, $5_1 = 0, $4_1 = 0, $4$hi = 0, i64toi32_i32$2 = 0;
  $5_1 = $0_1;
  block1 : {
   block : {
    i64toi32_i32$0 = 0;
    $4_1 = $1_1;
    $4$hi = i64toi32_i32$0;
    i64toi32_i32$2 = $1_1;
    i64toi32_i32$1 = 0;
    i64toi32_i32$3 = 32;
    i64toi32_i32$4 = i64toi32_i32$3 & 31 | 0;
    if (32 >>> 0 <= (i64toi32_i32$3 & 63 | 0) >>> 0) {
     i64toi32_i32$1 = 0;
     $13_1 = i64toi32_i32$0 >>> i64toi32_i32$4 | 0;
    } else {
     i64toi32_i32$1 = i64toi32_i32$0 >>> i64toi32_i32$4 | 0;
     $13_1 = (((1 << i64toi32_i32$4 | 0) - 1 | 0) & i64toi32_i32$0 | 0) << (32 - i64toi32_i32$4 | 0) | 0 | (i64toi32_i32$2 >>> i64toi32_i32$4 | 0) | 0;
    }
    if ($13_1) {
     break block
    }
    i64toi32_i32$1 = $4$hi;
    $2_1 = $4_1;
    if ($2_1 >>> 0 > 2147483647 >>> 0) {
     break block
    }
    if (!$2_1) {
     HEAP32[($0_1 + 8 | 0) >> 2] = 1;
     HEAP32[($0_1 + 4 | 0) >> 2] = 0;
     $19_1 = 0;
     break block1;
    }
    HEAPU8[1051101 >> 0] | 0;
    $3_1 = $55($2_1 | 0, 1 | 0) | 0;
    if ($3_1) {
     HEAP32[($0_1 + 8 | 0) >> 2] = $3_1;
     HEAP32[($0_1 + 4 | 0) >> 2] = $1_1;
     $19_1 = 0;
     break block1;
    }
    HEAP32[($0_1 + 8 | 0) >> 2] = $2_1;
    HEAP32[($0_1 + 4 | 0) >> 2] = 1;
    $19_1 = 1;
    break block1;
   }
   HEAP32[($0_1 + 4 | 0) >> 2] = 0;
   $19_1 = 1;
  }
  HEAP32[$5_1 >> 2] = $19_1;
 }
 
 function $29($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $2_1 = 0, i64toi32_i32$0 = 0, $5_1 = 0, $3_1 = 0, $4_1 = 0;
  $2_1 = global$0 - 80 | 0;
  global$0 = $2_1;
  $3_1 = HEAP32[($1_1 + 32 | 0) >> 2] | 0;
  $4_1 = HEAP32[($1_1 + 28 | 0) >> 2] | 0;
  $1_1 = 0;
  label : while (1) {
   block : {
    HEAP32[($2_1 + 12 | 0) >> 2] = $0_1 + $1_1 | 0;
    HEAP32[($2_1 + 44 | 0) >> 2] = 5;
    HEAP32[($2_1 + 36 | 0) >> 2] = 1;
    HEAP32[($2_1 + 20 | 0) >> 2] = 1;
    HEAP32[($2_1 + 16 | 0) >> 2] = 1049988;
    HEAP32[($2_1 + 28 | 0) >> 2] = 1;
    HEAP32[($2_1 + 40 | 0) >> 2] = $2_1 + 12 | 0;
    HEAP8[($2_1 + 76 | 0) >> 0] = 3;
    HEAP32[($2_1 + 72 | 0) >> 2] = 8;
    i64toi32_i32$0 = 0;
    HEAP32[($2_1 + 64 | 0) >> 2] = 32;
    HEAP32[($2_1 + 68 | 0) >> 2] = i64toi32_i32$0;
    i64toi32_i32$0 = 2;
    HEAP32[($2_1 + 56 | 0) >> 2] = 0;
    HEAP32[($2_1 + 60 | 0) >> 2] = i64toi32_i32$0;
    HEAP32[($2_1 + 48 | 0) >> 2] = 2;
    HEAP32[($2_1 + 32 | 0) >> 2] = $2_1 + 48 | 0;
    HEAP32[($2_1 + 24 | 0) >> 2] = $2_1 + 40 | 0;
    $5_1 = $9($4_1 | 0, $3_1 | 0, $2_1 + 16 | 0 | 0) | 0;
    if ($5_1) {
     break block
    }
    $1_1 = $1_1 + 1 | 0;
    if (($1_1 | 0) != (16 | 0)) {
     continue label
    }
   }
   break label;
  };
  global$0 = $2_1 + 80 | 0;
  return $5_1 | 0;
 }
 
 function $30($0_1, $1_1, $2_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  var $16_1 = 0, $3_1 = 0;
  block1 : {
   if (($1_1 | 0) >= (0 | 0)) {
    block : {
     if (HEAP32[($2_1 + 4 | 0) >> 2] | 0) {
      $3_1 = HEAP32[($2_1 + 8 | 0) >> 2] | 0;
      if ($3_1) {
       $16_1 = $50(HEAP32[$2_1 >> 2] | 0 | 0, $3_1 | 0, 1 | 0, $1_1 | 0) | 0;
       break block;
      }
     }
     $16_1 = 1;
     if (!$1_1) {
      break block
     }
     HEAPU8[1051101 >> 0] | 0;
     $16_1 = $55($1_1 | 0, 1 | 0) | 0;
    }
    $2_1 = $16_1;
    if ($2_1) {
     HEAP32[($0_1 + 8 | 0) >> 2] = $1_1;
     HEAP32[($0_1 + 4 | 0) >> 2] = $2_1;
     HEAP32[$0_1 >> 2] = 0;
     return;
    }
    HEAP32[($0_1 + 8 | 0) >> 2] = $1_1;
    HEAP32[($0_1 + 4 | 0) >> 2] = 1;
    break block1;
   }
   HEAP32[($0_1 + 4 | 0) >> 2] = 0;
  }
  HEAP32[$0_1 >> 2] = 1;
 }
 
 function $31($0_1, $1_1, $2_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  var i64toi32_i32$1 = 0, i64toi32_i32$0 = 0, $3_1 = 0, $4_1 = 0, $5_1 = 0, $6_1 = 0, $12_1 = 0, $13_1 = 0, $14_1 = 0, $15_1 = 0, i64toi32_i32$2 = 0, $78 = 0, $83 = 0;
  $3_1 = global$0 - 192 | 0;
  global$0 = $3_1;
  $6_1 = $3_1 + 16 | 0;
  $11($6_1 | 0, 64 | 0) | 0;
  i64toi32_i32$1 = $3_1;
  i64toi32_i32$0 = 271733878;
  HEAP32[(i64toi32_i32$1 + 88 | 0) >> 2] = -1732584194;
  HEAP32[(i64toi32_i32$1 + 92 | 0) >> 2] = i64toi32_i32$0;
  i64toi32_i32$0 = -271733879;
  HEAP32[(i64toi32_i32$1 + 80 | 0) >> 2] = 1732584193;
  HEAP32[(i64toi32_i32$1 + 84 | 0) >> 2] = i64toi32_i32$0;
  i64toi32_i32$0 = 0;
  HEAP32[(i64toi32_i32$1 + 96 | 0) >> 2] = 0;
  HEAP32[(i64toi32_i32$1 + 100 | 0) >> 2] = i64toi32_i32$0;
  $22($6_1 | 0, $1_1 | 0, $2_1 | 0);
  $1_1 = i64toi32_i32$1 + 104 | 0;
  $7($1_1 | 0, $6_1 | 0, 88 | 0) | 0;
  $2_1 = 0;
  $4_1 = global$0 - 80 | 0;
  global$0 = $4_1;
  $4_1 = $11($4_1 | 0, 56 | 0) | 0;
  $5_1 = HEAP32[($1_1 + 80 | 0) >> 2] | 0;
  HEAP32[($4_1 + 56 | 0) >> 2] = $5_1;
  HEAP32[($4_1 + 60 | 0) >> 2] = HEAP32[($1_1 + 84 | 0) >> 2] | 0;
  $5_1 = ($5_1 >>> 3 | 0) & 63 | 0;
  $22($1_1 | 0, 1049924 | 0, ($5_1 >>> 0 < 56 >>> 0 ? 56 : 120) - $5_1 | 0 | 0);
  label : while (1) {
   HEAP32[($2_1 + $4_1 | 0) >> 2] = HEAP32[($1_1 + $2_1 | 0) >> 2] | 0;
   $2_1 = $2_1 + 4 | 0;
   if (($2_1 | 0) != (56 | 0)) {
    continue label
   }
   break label;
  };
  $5_1 = $1_1 - -64 | 0;
  $2($5_1 | 0, $4_1 | 0);
  i64toi32_i32$1 = $4_1 + 72 | 0;
  i64toi32_i32$0 = 0;
  HEAP32[i64toi32_i32$1 >> 2] = 0;
  HEAP32[(i64toi32_i32$1 + 4 | 0) >> 2] = i64toi32_i32$0;
  i64toi32_i32$1 = $4_1;
  i64toi32_i32$0 = 0;
  HEAP32[(i64toi32_i32$1 + 64 | 0) >> 2] = 0;
  HEAP32[(i64toi32_i32$1 + 68 | 0) >> 2] = i64toi32_i32$0;
  $2_1 = -16;
  label1 : while (1) {
   $12_1 = ($2_1 + $4_1 | 0) + 80 | 0;
   $13_1 = HEAP32[(($2_1 + $5_1 | 0) + 16 | 0) >> 2] | 0;
   HEAP8[$12_1 >> 0] = $13_1;
   HEAP8[($12_1 + 1 | 0) >> 0] = $13_1 >>> 8 | 0;
   HEAP8[($12_1 + 2 | 0) >> 0] = $13_1 >>> 16 | 0;
   HEAP8[($12_1 + 3 | 0) >> 0] = $13_1 >>> 24 | 0;
   $2_1 = $2_1 + 4 | 0;
   if ($2_1) {
    continue label1
   }
   break label1;
  };
  i64toi32_i32$2 = $4_1;
  i64toi32_i32$0 = HEAP32[($4_1 + 64 | 0) >> 2] | 0;
  i64toi32_i32$1 = HEAP32[($4_1 + 68 | 0) >> 2] | 0;
  $78 = i64toi32_i32$0;
  i64toi32_i32$0 = $3_1;
  $14_1 = $78;
  HEAP8[$3_1 >> 0] = $14_1;
  HEAP8[($3_1 + 1 | 0) >> 0] = $14_1 >>> 8 | 0;
  HEAP8[($3_1 + 2 | 0) >> 0] = $14_1 >>> 16 | 0;
  HEAP8[($3_1 + 3 | 0) >> 0] = $14_1 >>> 24 | 0;
  HEAP8[($3_1 + 4 | 0) >> 0] = i64toi32_i32$1;
  HEAP8[($3_1 + 5 | 0) >> 0] = i64toi32_i32$1 >>> 8 | 0;
  HEAP8[($3_1 + 6 | 0) >> 0] = i64toi32_i32$1 >>> 16 | 0;
  HEAP8[($3_1 + 7 | 0) >> 0] = i64toi32_i32$1 >>> 24 | 0;
  i64toi32_i32$2 = $4_1 + 72 | 0;
  i64toi32_i32$1 = HEAP32[i64toi32_i32$2 >> 2] | 0;
  i64toi32_i32$0 = HEAP32[(i64toi32_i32$2 + 4 | 0) >> 2] | 0;
  $83 = i64toi32_i32$1;
  i64toi32_i32$1 = $3_1 + 8 | 0;
  $15_1 = $83;
  HEAP8[i64toi32_i32$1 >> 0] = $15_1;
  HEAP8[(i64toi32_i32$1 + 1 | 0) >> 0] = $15_1 >>> 8 | 0;
  HEAP8[(i64toi32_i32$1 + 2 | 0) >> 0] = $15_1 >>> 16 | 0;
  HEAP8[(i64toi32_i32$1 + 3 | 0) >> 0] = $15_1 >>> 24 | 0;
  HEAP8[(i64toi32_i32$1 + 4 | 0) >> 0] = i64toi32_i32$0;
  HEAP8[(i64toi32_i32$1 + 5 | 0) >> 0] = i64toi32_i32$0 >>> 8 | 0;
  HEAP8[(i64toi32_i32$1 + 6 | 0) >> 0] = i64toi32_i32$0 >>> 16 | 0;
  HEAP8[(i64toi32_i32$1 + 7 | 0) >> 0] = i64toi32_i32$0 >>> 24 | 0;
  global$0 = $4_1 + 80 | 0;
  HEAP32[($3_1 + 108 | 0) >> 2] = 1;
  HEAP32[($3_1 + 104 | 0) >> 2] = 1049456;
  i64toi32_i32$1 = $3_1;
  i64toi32_i32$0 = 0;
  HEAP32[(i64toi32_i32$1 + 116 | 0) >> 2] = 1;
  HEAP32[(i64toi32_i32$1 + 120 | 0) >> 2] = i64toi32_i32$0;
  HEAP32[(i64toi32_i32$1 + 20 | 0) >> 2] = 2;
  HEAP32[(i64toi32_i32$1 + 112 | 0) >> 2] = $6_1;
  HEAP32[(i64toi32_i32$1 + 16 | 0) >> 2] = i64toi32_i32$1;
  $13($0_1 | 0, $1_1 | 0);
  global$0 = i64toi32_i32$1 + 192 | 0;
 }
 
 function $32($1_1, $2_1) {
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  var i64toi32_i32$0 = 0, i64toi32_i32$1 = 0, i64toi32_i32$2 = 0, $3_1 = 0, $16_1 = 0, $24_1 = 0, $29_1 = 0, $32_1 = 0;
  $3_1 = global$0 - 32 | 0;
  global$0 = $3_1;
  block : {
   if ((HEAP32[$1_1 >> 2] | 0 | 0) != (-2147483648 | 0)) {
    $16_1 = $52($2_1 | 0, HEAP32[($1_1 + 4 | 0) >> 2] | 0 | 0, HEAP32[($1_1 + 8 | 0) >> 2] | 0 | 0) | 0;
    break block;
   }
   $1_1 = HEAP32[(HEAP32[($1_1 + 12 | 0) >> 2] | 0) >> 2] | 0;
   i64toi32_i32$2 = $1_1 + 8 | 0;
   i64toi32_i32$0 = HEAP32[i64toi32_i32$2 >> 2] | 0;
   i64toi32_i32$1 = HEAP32[(i64toi32_i32$2 + 4 | 0) >> 2] | 0;
   $24_1 = i64toi32_i32$0;
   i64toi32_i32$0 = $3_1 + 16 | 0;
   HEAP32[i64toi32_i32$0 >> 2] = $24_1;
   HEAP32[(i64toi32_i32$0 + 4 | 0) >> 2] = i64toi32_i32$1;
   i64toi32_i32$2 = $1_1 + 16 | 0;
   i64toi32_i32$1 = HEAP32[i64toi32_i32$2 >> 2] | 0;
   i64toi32_i32$0 = HEAP32[(i64toi32_i32$2 + 4 | 0) >> 2] | 0;
   $29_1 = i64toi32_i32$1;
   i64toi32_i32$1 = $3_1 + 24 | 0;
   HEAP32[i64toi32_i32$1 >> 2] = $29_1;
   HEAP32[(i64toi32_i32$1 + 4 | 0) >> 2] = i64toi32_i32$0;
   i64toi32_i32$2 = $1_1;
   i64toi32_i32$0 = HEAP32[$1_1 >> 2] | 0;
   i64toi32_i32$1 = HEAP32[($1_1 + 4 | 0) >> 2] | 0;
   $32_1 = i64toi32_i32$0;
   i64toi32_i32$0 = $3_1;
   HEAP32[(i64toi32_i32$0 + 8 | 0) >> 2] = $32_1;
   HEAP32[(i64toi32_i32$0 + 12 | 0) >> 2] = i64toi32_i32$1;
   $16_1 = $9(HEAP32[($2_1 + 28 | 0) >> 2] | 0 | 0, HEAP32[($2_1 + 32 | 0) >> 2] | 0 | 0, i64toi32_i32$0 + 8 | 0 | 0) | 0;
  }
  global$0 = $3_1 + 32 | 0;
  return $16_1 | 0;
 }
 
 function $33($0_1, $1_1, $2_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  var $3_1 = 0, $4_1 = 0, $5_1 = 0, $6_1 = 0, $7_1 = 0, $8_1 = 0, $9_1 = 0, $55_1 = 0, $13_1 = 0;
  $5_1 = global$0 - 16 | 0;
  global$0 = $5_1;
  block2 : {
   $13_1 = $0_1;
   $3_1 = HEAP32[($1_1 + 8 | 0) >> 2] | 0;
   if ($3_1 >>> 0 < (HEAP32[$1_1 >> 2] | 0) >>> 0) {
    $6_1 = $5_1 + 8 | 0;
    $7_1 = 1;
    $8_1 = 1;
    block1 : {
     $4_1 = HEAP32[$1_1 >> 2] | 0;
     if ($4_1) {
      $9_1 = HEAP32[($1_1 + 4 | 0) >> 2] | 0;
      block : {
       if (!$3_1) {
        $61($9_1 | 0, $4_1 | 0);
        $4_1 = 1;
        break block;
       }
       $7_1 = $3_1;
       $4_1 = $50($9_1 | 0, $4_1 | 0, 1 | 0, $3_1 | 0) | 0;
       if (!$4_1) {
        break block1
       }
      }
      HEAP32[$1_1 >> 2] = $3_1;
      HEAP32[($1_1 + 4 | 0) >> 2] = $4_1;
     }
     $8_1 = -2147483647;
    }
    HEAP32[($6_1 + 4 | 0) >> 2] = $7_1;
    HEAP32[$6_1 >> 2] = $8_1;
    $3_1 = HEAP32[($5_1 + 8 | 0) >> 2] | 0;
    if (($3_1 | 0) != (-2147483647 | 0)) {
     break block2
    }
    $55_1 = HEAP32[($1_1 + 8 | 0) >> 2] | 0;
   } else {
    $55_1 = $3_1
   }
   HEAP32[($13_1 + 4 | 0) >> 2] = $55_1;
   HEAP32[$0_1 >> 2] = HEAP32[($1_1 + 4 | 0) >> 2] | 0;
   global$0 = $5_1 + 16 | 0;
   return;
  }
  $49($3_1 | 0, HEAP32[($5_1 + 12 | 0) >> 2] | 0 | 0, $2_1 | 0);
  wasm2js_trap();
 }
 
 function $34($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var i64toi32_i32$1 = 0, i64toi32_i32$0 = 0;
  $0_1 = global$0 - 48 | 0;
  global$0 = $0_1;
  if (HEAPU8[1051100 >> 0] | 0) {
   HEAP32[($0_1 + 12 | 0) >> 2] = 2;
   HEAP32[($0_1 + 8 | 0) >> 2] = 1050420;
   i64toi32_i32$1 = $0_1;
   i64toi32_i32$0 = 0;
   HEAP32[($0_1 + 20 | 0) >> 2] = 1;
   HEAP32[($0_1 + 24 | 0) >> 2] = i64toi32_i32$0;
   HEAP32[($0_1 + 44 | 0) >> 2] = $1_1;
   i64toi32_i32$0 = 0;
   i64toi32_i32$1 = 6;
   i64toi32_i32$1 = i64toi32_i32$0 | i64toi32_i32$1 | 0;
   HEAP32[($0_1 + 32 | 0) >> 2] = $0_1 + 44 | 0 | 0 | 0;
   HEAP32[($0_1 + 36 | 0) >> 2] = i64toi32_i32$1;
   HEAP32[($0_1 + 16 | 0) >> 2] = $0_1 + 32 | 0;
   $45($0_1 + 8 | 0 | 0, 1050460 | 0);
   wasm2js_trap();
  }
  global$0 = $0_1 + 48 | 0;
 }
 
 function $35($0_1) {
  $0_1 = $0_1 | 0;
  var i64toi32_i32$1 = 0, i64toi32_i32$0 = 0, $15_1 = 0, $15$hi = 0, $7_1 = 0;
  wasm2js_trap();
 }
 
 function $36($0_1, $1_1, $2_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  var $3_1 = 0;
  $3_1 = HEAP32[($0_1 + 8 | 0) >> 2] | 0;
  if ($2_1 >>> 0 > ((HEAP32[$0_1 >> 2] | 0) - $3_1 | 0) >>> 0) {
   $21($0_1 | 0, $3_1 | 0, $2_1 | 0);
   $3_1 = HEAP32[($0_1 + 8 | 0) >> 2] | 0;
  }
  $7((HEAP32[($0_1 + 4 | 0) >> 2] | 0) + $3_1 | 0 | 0, $1_1 | 0, $2_1 | 0) | 0;
  HEAP32[($0_1 + 8 | 0) >> 2] = $2_1 + $3_1 | 0;
  return 0 | 0;
 }
 
 function $37($0_1, $1_1, $2_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  var $3_1 = 0, $5_1 = 0, $4_1 = 0, $7_1 = 0, $6_1 = 0, i64toi32_i32$4 = 0, i64toi32_i32$0 = 0, i64toi32_i32$1 = 0, $77 = 0, $8_1 = 0, i64toi32_i32$3 = 0, $22_1 = 0, $58_1 = 0, $9_1 = 0, $90 = 0, $10_1 = 0, $10$hi = 0, i64toi32_i32$2 = 0, $49_1 = 0, $64_1 = 0;
  $6_1 = global$0 - 16 | 0;
  global$0 = $6_1;
  $8_1 = $6_1 + 8 | 0;
  $3_1 = global$0 - 32 | 0;
  global$0 = $3_1;
  block : {
   $2_1 = $1_1 + $2_1 | 0;
   if ($2_1 >>> 0 < $1_1 >>> 0) {
    break block
   }
   $1_1 = 8;
   $5_1 = HEAP32[$0_1 >> 2] | 0;
   $7_1 = $5_1 << 1 | 0;
   $2_1 = $2_1 >>> 0 < $7_1 >>> 0 ? $7_1 : $2_1;
   $7_1 = $2_1 >>> 0 < 8 >>> 0 ? $1_1 : $2_1;
   i64toi32_i32$0 = 0;
   $10_1 = $7_1;
   $10$hi = i64toi32_i32$0;
   i64toi32_i32$2 = $7_1;
   i64toi32_i32$1 = 0;
   i64toi32_i32$3 = 32;
   i64toi32_i32$4 = i64toi32_i32$3 & 31 | 0;
   if (32 >>> 0 <= (i64toi32_i32$3 & 63 | 0) >>> 0) {
    i64toi32_i32$1 = 0;
    $22_1 = i64toi32_i32$0 >>> i64toi32_i32$4 | 0;
   } else {
    i64toi32_i32$1 = i64toi32_i32$0 >>> i64toi32_i32$4 | 0;
    $22_1 = (((1 << i64toi32_i32$4 | 0) - 1 | 0) & i64toi32_i32$0 | 0) << (32 - i64toi32_i32$4 | 0) | 0 | (i64toi32_i32$2 >>> i64toi32_i32$4 | 0) | 0;
   }
   if ($22_1) {
    break block
   }
   i64toi32_i32$1 = $10$hi;
   $2_1 = $10_1;
   if ($2_1 >>> 0 > 2147483647 >>> 0) {
    break block
   }
   $49_1 = $3_1;
   if ($5_1) {
    HEAP32[($3_1 + 28 | 0) >> 2] = $5_1;
    HEAP32[($3_1 + 20 | 0) >> 2] = HEAP32[($0_1 + 4 | 0) >> 2] | 0;
    $58_1 = 1;
   } else {
    $58_1 = 0
   }
   HEAP32[($49_1 + 24 | 0) >> 2] = $58_1;
   $5_1 = $3_1 + 20 | 0;
   $4_1 = $3_1 + 8 | 0;
   $64_1 = $4_1;
   block4 : {
    block3 : {
     block1 : {
      block2 : {
       if (($2_1 | 0) >= (0 | 0)) {
        if (HEAP32[($5_1 + 4 | 0) >> 2] | 0) {
         $9_1 = HEAP32[($5_1 + 8 | 0) >> 2] | 0;
         if ($9_1) {
          $77 = $50(HEAP32[$5_1 >> 2] | 0 | 0, $9_1 | 0, 1 | 0, $2_1 | 0) | 0;
          break block1;
         }
        }
        if (!$2_1) {
         break block2
        }
        HEAPU8[1051101 >> 0] | 0;
        $77 = $55($2_1 | 0, 1 | 0) | 0;
        break block1;
       }
       HEAP32[($4_1 + 4 | 0) >> 2] = 0;
       break block3;
      }
      $77 = 1;
     }
     $5_1 = $77;
     if ($5_1) {
      HEAP32[($4_1 + 8 | 0) >> 2] = $2_1;
      HEAP32[($4_1 + 4 | 0) >> 2] = $5_1;
      $90 = 0;
      break block4;
     }
     HEAP32[($4_1 + 8 | 0) >> 2] = $2_1;
     HEAP32[($4_1 + 4 | 0) >> 2] = 1;
    }
    $90 = 1;
   }
   HEAP32[$64_1 >> 2] = $90;
   if (!(HEAP32[($3_1 + 8 | 0) >> 2] | 0)) {
    $2_1 = HEAP32[($3_1 + 12 | 0) >> 2] | 0;
    HEAP32[$0_1 >> 2] = $7_1;
    HEAP32[($0_1 + 4 | 0) >> 2] = $2_1;
    $4_1 = -2147483647;
    break block;
   }
   $1_1 = HEAP32[($3_1 + 16 | 0) >> 2] | 0;
   $4_1 = HEAP32[($3_1 + 12 | 0) >> 2] | 0;
  }
  HEAP32[($8_1 + 4 | 0) >> 2] = $1_1;
  HEAP32[$8_1 >> 2] = $4_1;
  global$0 = $3_1 + 32 | 0;
  $0_1 = HEAP32[($6_1 + 8 | 0) >> 2] | 0;
  if (($0_1 | 0) != (-2147483647 | 0)) {
   $49($0_1 | 0, HEAP32[($6_1 + 12 | 0) >> 2] | 0 | 0, 1048956 | 0);
   wasm2js_trap();
  }
  global$0 = $6_1 + 16 | 0;
 }
 
 function $38($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $2_1 = 0, $3_1 = 0;
  HEAPU8[1051101 >> 0] | 0;
  $2_1 = HEAP32[($1_1 + 4 | 0) >> 2] | 0;
  $3_1 = HEAP32[$1_1 >> 2] | 0;
  $1_1 = $55(8 | 0, 4 | 0) | 0;
  if (!$1_1) {
   $69(4 | 0, 8 | 0);
   wasm2js_trap();
  }
  HEAP32[($1_1 + 4 | 0) >> 2] = $2_1;
  HEAP32[$1_1 >> 2] = $3_1;
  HEAP32[($0_1 + 4 | 0) >> 2] = 1050492;
  HEAP32[$0_1 >> 2] = $1_1;
 }
 
 function $39($0_1, $1_1, $2_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  var $3_1 = 0;
  $3_1 = HEAP32[($0_1 + 8 | 0) >> 2] | 0;
  if ($2_1 >>> 0 > ((HEAP32[$0_1 >> 2] | 0) - $3_1 | 0) >>> 0) {
   $23($0_1 | 0, $3_1 | 0, $2_1 | 0);
   $3_1 = HEAP32[($0_1 + 8 | 0) >> 2] | 0;
  }
  $7((HEAP32[($0_1 + 4 | 0) >> 2] | 0) + $3_1 | 0 | 0, $1_1 | 0, $2_1 | 0) | 0;
  HEAP32[($0_1 + 8 | 0) >> 2] = $2_1 + $3_1 | 0;
  return 0 | 0;
 }
 
 function $40($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $2_1 = 0;
  $2_1 = global$0 - 32 | 0;
  global$0 = $2_1;
  HEAP32[($2_1 + 16 | 0) >> 2] = 0;
  HEAP32[($2_1 + 4 | 0) >> 2] = 1;
  HEAP32[($2_1 + 8 | 0) >> 2] = 4;
  HEAP32[($2_1 + 12 | 0) >> 2] = 0;
  HEAP32[($2_1 + 28 | 0) >> 2] = 46;
  HEAP32[($2_1 + 24 | 0) >> 2] = $0_1;
  HEAP32[$2_1 >> 2] = $2_1 + 24 | 0;
  $45($2_1 | 0, $1_1 | 0);
  wasm2js_trap();
 }
 
 function $41($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $17_1 = 0;
  block : {
   if (!$1_1 | !($46($0_1 | 0, $1_1 | 0) | 0) | 0) {
    break block
   }
   if ($0_1) {
    HEAPU8[1051101 >> 0] | 0;
    $1_1 = $55($0_1 | 0, $1_1 | 0) | 0;
    if (!$1_1) {
     break block
    }
   }
   return $1_1 | 0;
  }
  wasm2js_trap();
 }
 
 function $42($0_1, $1_1, $2_1, $3_1, $4_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  $3_1 = $3_1 | 0;
  $4_1 = $4_1 | 0;
  block : {
   if (($2_1 | 0) == (1114112 | 0)) {
    break block
   }
   if (!(FUNCTION_TABLE[HEAP32[($1_1 + 16 | 0) >> 2] | 0 | 0]($0_1, $2_1) | 0)) {
    break block
   }
   return 1 | 0;
  }
  if (!$3_1) {
   return 0 | 0
  }
  return FUNCTION_TABLE[HEAP32[($1_1 + 12 | 0) >> 2] | 0 | 0]($0_1, $3_1, $4_1) | 0 | 0;
 }
 
 function $43($0_1, $1_1, $2_1, $3_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  $3_1 = $3_1 | 0;
  block : {
   if (!(!$3_1 | !($46($1_1 | 0, $3_1 | 0) | 0) | 0)) {
    $0_1 = $50($0_1 | 0, $1_1 | 0, $3_1 | 0, $2_1 | 0) | 0;
    if ($0_1) {
     break block
    }
   }
   wasm2js_trap();
  }
  return $0_1 | 0;
 }
 
 function $44($1_1, $2_1) {
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  var $3_1 = 0, $29_1 = 0, $4_1 = 0, $26_1 = 0;
  $1_1 = global$0 - 16 | 0;
  global$0 = $1_1;
  $4_1 = FUNCTION_TABLE[HEAP32[((HEAP32[($2_1 + 32 | 0) >> 2] | 0) + 12 | 0) >> 2] | 0 | 0](HEAP32[($2_1 + 28 | 0) >> 2] | 0, 1050372, 11) | 0;
  $3_1 = $1_1 + 8 | 0;
  HEAP8[($3_1 + 5 | 0) >> 0] = 0;
  HEAP8[($3_1 + 4 | 0) >> 0] = $4_1;
  HEAP32[$3_1 >> 2] = $2_1;
  $2_1 = $3_1;
  $3_1 = HEAPU8[($2_1 + 4 | 0) >> 0] | 0;
  if (HEAPU8[($2_1 + 5 | 0) >> 0] | 0) {
   $26_1 = $2_1;
   block : {
    $29_1 = 1;
    if ($3_1 & 1 | 0) {
     break block
    }
    $2_1 = HEAP32[$2_1 >> 2] | 0;
    if (!((HEAPU8[($2_1 + 20 | 0) >> 0] | 0) & 4 | 0)) {
     $29_1 = FUNCTION_TABLE[HEAP32[((HEAP32[($2_1 + 32 | 0) >> 2] | 0) + 12 | 0) >> 2] | 0 | 0](HEAP32[($2_1 + 28 | 0) >> 2] | 0, 1050893, 2) | 0;
     break block;
    }
    $29_1 = FUNCTION_TABLE[HEAP32[((HEAP32[($2_1 + 32 | 0) >> 2] | 0) + 12 | 0) >> 2] | 0 | 0](HEAP32[($2_1 + 28 | 0) >> 2] | 0, 1050892, 1) | 0;
   }
   $3_1 = $29_1;
   HEAP8[($26_1 + 4 | 0) >> 0] = $3_1;
  }
  global$0 = $1_1 + 16 | 0;
  return $3_1 & 1 | 0 | 0;
 }
 
 function $45($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $2_1 = 0, $3_1 = 0, i64toi32_i32$0 = 0, i64toi32_i32$1 = 0, $23_1 = 0, $46_1 = 0, $59_1 = 0;
  $2_1 = global$0 - 16 | 0;
  global$0 = $2_1;
  HEAP16[($2_1 + 12 | 0) >> 1] = 1;
  HEAP32[($2_1 + 8 | 0) >> 2] = $1_1;
  HEAP32[($2_1 + 4 | 0) >> 2] = $0_1;
  $1_1 = global$0 - 16 | 0;
  global$0 = $1_1;
  $0_1 = $2_1 + 4 | 0;
  i64toi32_i32$0 = HEAP32[$0_1 >> 2] | 0;
  i64toi32_i32$1 = HEAP32[($0_1 + 4 | 0) >> 2] | 0;
  HEAP32[($1_1 + 12 | 0) >> 2] = $0_1;
  $23_1 = i64toi32_i32$0;
  i64toi32_i32$0 = $1_1;
  HEAP32[($1_1 + 4 | 0) >> 2] = $23_1;
  HEAP32[($1_1 + 8 | 0) >> 2] = i64toi32_i32$1;
  $0_1 = global$0 - 16 | 0;
  global$0 = $0_1;
  $1_1 = $1_1 + 4 | 0;
  $2_1 = HEAP32[$1_1 >> 2] | 0;
  $3_1 = HEAP32[($2_1 + 12 | 0) >> 2] | 0;
  block3 : {
   block2 : {
    block1 : {
     switch (HEAP32[($2_1 + 4 | 0) >> 2] | 0 | 0) {
     case 0:
      if ($3_1) {
       break block2
      }
      $2_1 = 1;
      $3_1 = 0;
      break block3;
     case 1:
      break block1;
     default:
      break block2;
     };
    }
    if ($3_1) {
     break block2
    }
    $2_1 = HEAP32[$2_1 >> 2] | 0;
    $3_1 = HEAP32[($2_1 + 4 | 0) >> 2] | 0;
    $2_1 = HEAP32[$2_1 >> 2] | 0;
    break block3;
   }
   HEAP32[$0_1 >> 2] = -2147483648;
   HEAP32[($0_1 + 12 | 0) >> 2] = $1_1;
   $46_1 = $0_1;
   $0_1 = HEAP32[($1_1 + 8 | 0) >> 2] | 0;
   $26($46_1 | 0, 1050536 | 0, HEAP32[($1_1 + 4 | 0) >> 2] | 0 | 0, HEAPU8[($0_1 + 8 | 0) >> 0] | 0 | 0, HEAPU8[($0_1 + 9 | 0) >> 0] | 0 | 0);
   wasm2js_trap();
  }
  HEAP32[($0_1 + 4 | 0) >> 2] = $3_1;
  HEAP32[$0_1 >> 2] = $2_1;
  $59_1 = $0_1;
  $0_1 = HEAP32[($1_1 + 8 | 0) >> 2] | 0;
  $26($59_1 | 0, 1050508 | 0, HEAP32[($1_1 + 4 | 0) >> 2] | 0 | 0, HEAPU8[($0_1 + 8 | 0) >> 0] | 0 | 0, HEAPU8[($0_1 + 9 | 0) >> 0] | 0 | 0);
  wasm2js_trap();
 }
 
 function $46($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $2_1 = 0;
  return ((__wasm_popcnt_i32($1_1 | 0) | 0 | 0) == (1 | 0) ? (-2147483648 - $1_1 | 0) >>> 0 >= $0_1 >>> 0 : $2_1) | 0;
 }
 
 function $47($0_1) {
  $0_1 = $0_1 | 0;
  var $1_1 = 0;
  wasm2js_trap();
 }
 
 function $48($0_1) {
  $0_1 = $0_1 | 0;
  var $1_1 = 0;
  $1_1 = HEAP32[$0_1 >> 2] | 0;
  if ($1_1) {
   $61(HEAP32[($0_1 + 4 | 0) >> 2] | 0 | 0, $1_1 | 0)
  }
 }
 
 function $49($0_1, $1_1, $2_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  if (!$0_1) {
   $0_1 = global$0 - 32 | 0;
   global$0 = $0_1;
   HEAP32[($0_1 + 24 | 0) >> 2] = 0;
   HEAP32[($0_1 + 12 | 0) >> 2] = 1;
   HEAP32[($0_1 + 8 | 0) >> 2] = 1050616;
   HEAP32[($0_1 + 16 | 0) >> 2] = 4;
   HEAP32[($0_1 + 20 | 0) >> 2] = 0;
   $45($0_1 + 8 | 0 | 0, $2_1 | 0);
   wasm2js_trap();
  }
  $69($0_1 | 0, $1_1 | 0);
  wasm2js_trap();
 }
 
 function $50($1_1, $2_1, $3_1, $4_1) {
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  $3_1 = $3_1 | 0;
  $4_1 = $4_1 | 0;
  var $5_1 = 0, $7_1 = 0, $6_1 = 0, $8_1 = 0, $38_1 = 0, $9_1 = 0, $10_1 = 0, $210 = 0, scratch = 0;
  block2 : {
   block5 : {
    block11 : {
     block13 : {
      block12 : {
       block : {
        $6_1 = $1_1 - 4 | 0;
        $7_1 = HEAP32[$6_1 >> 2] | 0;
        $5_1 = $7_1 & -8 | 0;
        $8_1 = $7_1 & 3 | 0;
        if ($5_1 >>> 0 >= (($8_1 ? 4 : 8) + $2_1 | 0) >>> 0) {
         $10_1 = $2_1 + 39 | 0;
         if ($10_1 >>> 0 < $5_1 >>> 0 ? $8_1 : 0) {
          break block
         }
         block3 : {
          block1 : {
           if ($3_1 >>> 0 >= 9 >>> 0) {
            $9_1 = $12($3_1 | 0, $4_1 | 0) | 0;
            if ($9_1) {
             break block1
            }
            $38_1 = 0;
            break block2;
           }
           if ($4_1 >>> 0 > -65588 >>> 0) {
            break block3
           }
           $2_1 = $4_1 >>> 0 < 11 >>> 0 ? 16 : ($4_1 + 11 | 0) & -8 | 0;
           block4 : {
            if (!$8_1) {
             if ($2_1 >>> 0 < 256 >>> 0 | $5_1 >>> 0 < ($2_1 | 4 | 0) >>> 0 | 0 | ($5_1 - $2_1 | 0) >>> 0 >= 131073 >>> 0 | 0) {
              break block4
             }
             break block5;
            }
            $3_1 = $1_1 - 8 | 0;
            $8_1 = $3_1 + $5_1 | 0;
            block6 : {
             block9 : {
              block7 : {
               block8 : {
                if ($2_1 >>> 0 > $5_1 >>> 0) {
                 if (($8_1 | 0) == (HEAP32[1051588 >> 2] | 0 | 0)) {
                  break block6
                 }
                 if (($8_1 | 0) == (HEAP32[1051584 >> 2] | 0 | 0)) {
                  break block7
                 }
                 $7_1 = HEAP32[($8_1 + 4 | 0) >> 2] | 0;
                 if ($7_1 & 2 | 0) {
                  break block4
                 }
                 $7_1 = $7_1 & -8 | 0;
                 $5_1 = $7_1 + $5_1 | 0;
                 if ($5_1 >>> 0 < $2_1 >>> 0) {
                  break block4
                 }
                 $15($8_1 | 0, $7_1 | 0);
                 $4_1 = $5_1 - $2_1 | 0;
                 if ($4_1 >>> 0 < 16 >>> 0) {
                  break block8
                 }
                 HEAP32[$6_1 >> 2] = $2_1 | ((HEAP32[$6_1 >> 2] | 0) & 1 | 0) | 0 | 2 | 0;
                 $2_1 = $2_1 + $3_1 | 0;
                 HEAP32[($2_1 + 4 | 0) >> 2] = $4_1 | 3 | 0;
                 $3_1 = $3_1 + $5_1 | 0;
                 HEAP32[($3_1 + 4 | 0) >> 2] = HEAP32[($3_1 + 4 | 0) >> 2] | 0 | 1 | 0;
                 $10($2_1 | 0, $4_1 | 0);
                 break block5;
                }
                $4_1 = $5_1 - $2_1 | 0;
                if ($4_1 >>> 0 > 15 >>> 0) {
                 break block9
                }
                break block5;
               }
               HEAP32[$6_1 >> 2] = $5_1 | ((HEAP32[$6_1 >> 2] | 0) & 1 | 0) | 0 | 2 | 0;
               $2_1 = $3_1 + $5_1 | 0;
               HEAP32[($2_1 + 4 | 0) >> 2] = HEAP32[($2_1 + 4 | 0) >> 2] | 0 | 1 | 0;
               break block5;
              }
              $5_1 = (HEAP32[1051576 >> 2] | 0) + $5_1 | 0;
              if ($5_1 >>> 0 < $2_1 >>> 0) {
               break block4
              }
              block10 : {
               $4_1 = $5_1 - $2_1 | 0;
               if ($4_1 >>> 0 <= 15 >>> 0) {
                HEAP32[$6_1 >> 2] = $7_1 & 1 | 0 | $5_1 | 0 | 2 | 0;
                $2_1 = $3_1 + $5_1 | 0;
                HEAP32[($2_1 + 4 | 0) >> 2] = HEAP32[($2_1 + 4 | 0) >> 2] | 0 | 1 | 0;
                $4_1 = 0;
                $2_1 = 0;
                break block10;
               }
               HEAP32[$6_1 >> 2] = $2_1 | ($7_1 & 1 | 0) | 0 | 2 | 0;
               $2_1 = $2_1 + $3_1 | 0;
               HEAP32[($2_1 + 4 | 0) >> 2] = $4_1 | 1 | 0;
               $3_1 = $3_1 + $5_1 | 0;
               HEAP32[$3_1 >> 2] = $4_1;
               HEAP32[($3_1 + 4 | 0) >> 2] = (HEAP32[($3_1 + 4 | 0) >> 2] | 0) & -2 | 0;
              }
              HEAP32[1051584 >> 2] = $2_1;
              HEAP32[1051576 >> 2] = $4_1;
              break block5;
             }
             HEAP32[$6_1 >> 2] = $2_1 | ($7_1 & 1 | 0) | 0 | 2 | 0;
             $2_1 = $2_1 + $3_1 | 0;
             HEAP32[($2_1 + 4 | 0) >> 2] = $4_1 | 3 | 0;
             HEAP32[($8_1 + 4 | 0) >> 2] = HEAP32[($8_1 + 4 | 0) >> 2] | 0 | 1 | 0;
             $10($2_1 | 0, $4_1 | 0);
             break block5;
            }
            $5_1 = (HEAP32[1051580 >> 2] | 0) + $5_1 | 0;
            if ($5_1 >>> 0 > $2_1 >>> 0) {
             break block11
            }
           }
           $2_1 = $0($4_1 | 0) | 0;
           if (!$2_1) {
            break block3
           }
           $210 = $2_1;
           $2_1 = HEAP32[$6_1 >> 2] | 0;
           $2_1 = ($2_1 & 3 | 0 ? -4 : -8) + ($2_1 & -8 | 0) | 0;
           scratch = $7($210 | 0, $1_1 | 0, ($2_1 >>> 0 < $4_1 >>> 0 ? $2_1 : $4_1) | 0) | 0;
           $8($1_1 | 0);
           $38_1 = scratch;
           break block2;
          }
          $7($9_1 | 0, $1_1 | 0, ($2_1 >>> 0 < $4_1 >>> 0 ? $2_1 : $4_1) | 0) | 0;
          $3_1 = HEAP32[$6_1 >> 2] | 0;
          $4_1 = $3_1 & -8 | 0;
          $3_1 = $3_1 & 3 | 0;
          if ($4_1 >>> 0 < ($2_1 + ($3_1 ? 4 : 8) | 0) >>> 0) {
           break block12
          }
          if ($4_1 >>> 0 > $10_1 >>> 0 ? $3_1 : 0) {
           break block13
          }
          $8($1_1 | 0);
         }
         $38_1 = $9_1;
         break block2;
        }
        $40(1050245 | 0, 1050292 | 0);
        wasm2js_trap();
       }
       $40(1050308 | 0, 1050356 | 0);
       wasm2js_trap();
      }
      $40(1050245 | 0, 1050292 | 0);
      wasm2js_trap();
     }
     $40(1050308 | 0, 1050356 | 0);
     wasm2js_trap();
    }
    HEAP32[$6_1 >> 2] = $2_1 | ($7_1 & 1 | 0) | 0 | 2 | 0;
    $3_1 = $2_1 + $3_1 | 0;
    $2_1 = $5_1 - $2_1 | 0;
    HEAP32[($3_1 + 4 | 0) >> 2] = $2_1 | 1 | 0;
    HEAP32[1051580 >> 2] = $2_1;
    HEAP32[1051588 >> 2] = $3_1;
    $38_1 = $1_1;
    break block2;
   }
   $38_1 = $1_1;
  }
  return $38_1 | 0;
 }
 
 function $51($0_1, $1_1, $2_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  if ($1_1) {
   $61($0_1 | 0, $1_1 | 0)
  }
 }
 
 function $52($0_1, $1_1, $2_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  $2_1 = $2_1 | 0;
  return FUNCTION_TABLE[HEAP32[((HEAP32[($0_1 + 32 | 0) >> 2] | 0) + 12 | 0) >> 2] | 0 | 0](HEAP32[($0_1 + 28 | 0) >> 2] | 0, $1_1, $2_1) | 0 | 0;
 }
 
 function $53($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  return FUNCTION_TABLE[HEAP32[((HEAP32[($0_1 + 4 | 0) >> 2] | 0) + 12 | 0) >> 2] | 0 | 0](HEAP32[$0_1 >> 2] | 0, $1_1) | 0 | 0;
 }
 
 function $54($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  return $5($1_1 | 0, HEAP32[($0_1 + 4 | 0) >> 2] | 0 | 0, HEAP32[($0_1 + 8 | 0) >> 2] | 0 | 0) | 0 | 0;
 }
 
 function $55($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $7_1 = 0;
  block : {
   if ($1_1 >>> 0 >= 9 >>> 0) {
    $7_1 = $12($1_1 | 0, $0_1 | 0) | 0;
    break block;
   }
   $7_1 = $0($0_1 | 0) | 0;
  }
  return $7_1 | 0;
 }
 
 function $56($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var i64toi32_i32$1 = 0, i64toi32_i32$0 = 0;
  i64toi32_i32$1 = $0_1;
  i64toi32_i32$0 = 423374643;
  HEAP32[(i64toi32_i32$1 + 8 | 0) >> 2] = -222248789;
  HEAP32[(i64toi32_i32$1 + 12 | 0) >> 2] = i64toi32_i32$0;
  i64toi32_i32$0 = -348009273;
  HEAP32[i64toi32_i32$1 >> 2] = -1223923506;
  HEAP32[(i64toi32_i32$1 + 4 | 0) >> 2] = i64toi32_i32$0;
 }
 
 function $57($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var i64toi32_i32$1 = 0, i64toi32_i32$0 = 0;
  i64toi32_i32$1 = $0_1;
  i64toi32_i32$0 = 1676365868;
  HEAP32[(i64toi32_i32$1 + 8 | 0) >> 2] = -691315347;
  HEAP32[(i64toi32_i32$1 + 12 | 0) >> 2] = i64toi32_i32$0;
  i64toi32_i32$0 = -1182065807;
  HEAP32[i64toi32_i32$1 >> 2] = 1470513528;
  HEAP32[(i64toi32_i32$1 + 4 | 0) >> 2] = i64toi32_i32$0;
 }
 
 function $58($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  HEAP32[($0_1 + 4 | 0) >> 2] = 1050492;
  HEAP32[$0_1 >> 2] = $1_1;
 }
 
 function $59($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  return $52($1_1 | 0, HEAP32[$0_1 >> 2] | 0 | 0, HEAP32[($0_1 + 4 | 0) >> 2] | 0 | 0) | 0 | 0;
 }
 
 function $60($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  return $5($1_1 | 0, HEAP32[$0_1 >> 2] | 0 | 0, HEAP32[($0_1 + 4 | 0) >> 2] | 0 | 0) | 0 | 0;
 }
 
 function $61($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $2_1 = 0, $3_1 = 0;
  block1 : {
   block : {
    $2_1 = HEAP32[($0_1 - 4 | 0) >> 2] | 0;
    $3_1 = $2_1 & -8 | 0;
    $2_1 = $2_1 & 3 | 0;
    if ($3_1 >>> 0 >= (($2_1 ? 4 : 8) + $1_1 | 0) >>> 0) {
     if ($3_1 >>> 0 > ($1_1 + 39 | 0) >>> 0 ? $2_1 : 0) {
      break block
     }
     $8($0_1 | 0);
     break block1;
    }
    $40(1050245 | 0, 1050292 | 0);
    wasm2js_trap();
   }
   $40(1050308 | 0, 1050356 | 0);
   wasm2js_trap();
  }
 }
 
 function $62($2_1, $3_1) {
  $2_1 = $2_1 | 0;
  $3_1 = $3_1 | 0;
  var $5_1 = 0, $4_1 = 0, $6_1 = 0, $8_1 = 0, $9_1 = 0, $7_1 = 0, $10_1 = 0, $11_1 = 0, $12_1 = 0, $13_1 = 0, $14_1 = 0, $15_1 = 0, $16_1 = 0, $17_1 = 0, $18_1 = 0, $19_1 = 0, $20_1 = 0, $21_1 = 0, scratch = 0, scratch_9 = 0;
  $4_1 = HEAP32[$2_1 >> 2] | 0;
  $6_1 = global$0 - 16 | 0;
  global$0 = $6_1;
  $5_1 = 10;
  block : {
   if ($4_1 >>> 0 < 1e4 >>> 0) {
    $2_1 = $4_1;
    break block;
   }
   label : while (1) {
    $8_1 = ($6_1 + 6 | 0) + $5_1 | 0;
    $2_1 = ($4_1 >>> 0) / (1e4 >>> 0) | 0;
    $9_1 = $4_1 - Math_imul($2_1, 1e4) | 0;
    $7_1 = (($9_1 & 65535 | 0) >>> 0) / (100 >>> 0) | 0;
    $10_1 = ($7_1 << 1 | 0) + 1050897 | 0;
    $11_1 = $8_1 - 4 | 0;
    $12_1 = HEAPU8[$10_1 >> 0] | 0 | ((HEAPU8[($10_1 + 1 | 0) >> 0] | 0) << 8 | 0) | 0;
    HEAP8[$11_1 >> 0] = $12_1;
    HEAP8[($11_1 + 1 | 0) >> 0] = $12_1 >>> 8 | 0;
    $13_1 = ((($9_1 - Math_imul($7_1, 100) | 0) & 65535 | 0) << 1 | 0) + 1050897 | 0;
    $14_1 = $8_1 - 2 | 0;
    $15_1 = HEAPU8[$13_1 >> 0] | 0 | ((HEAPU8[($13_1 + 1 | 0) >> 0] | 0) << 8 | 0) | 0;
    HEAP8[$14_1 >> 0] = $15_1;
    HEAP8[($14_1 + 1 | 0) >> 0] = $15_1 >>> 8 | 0;
    $5_1 = $5_1 - 4 | 0;
    scratch = $4_1 >>> 0 > 99999999 >>> 0;
    $4_1 = $2_1;
    if (scratch) {
     continue label
    }
    break label;
   };
  }
  block1 : {
   if ($2_1 >>> 0 <= 99 >>> 0) {
    $4_1 = $2_1;
    break block1;
   }
   $5_1 = $5_1 - 2 | 0;
   $4_1 = (($2_1 & 65535 | 0) >>> 0) / (100 >>> 0) | 0;
   $16_1 = ((($2_1 - Math_imul($4_1, 100) | 0) & 65535 | 0) << 1 | 0) + 1050897 | 0;
   $17_1 = $5_1 + ($6_1 + 6 | 0) | 0;
   $18_1 = HEAPU8[$16_1 >> 0] | 0 | ((HEAPU8[($16_1 + 1 | 0) >> 0] | 0) << 8 | 0) | 0;
   HEAP8[$17_1 >> 0] = $18_1;
   HEAP8[($17_1 + 1 | 0) >> 0] = $18_1 >>> 8 | 0;
  }
  block2 : {
   if ($4_1 >>> 0 >= 10 >>> 0) {
    $5_1 = $5_1 - 2 | 0;
    $19_1 = ($4_1 << 1 | 0) + 1050897 | 0;
    $20_1 = $5_1 + ($6_1 + 6 | 0) | 0;
    $21_1 = HEAPU8[$19_1 >> 0] | 0 | ((HEAPU8[($19_1 + 1 | 0) >> 0] | 0) << 8 | 0) | 0;
    HEAP8[$20_1 >> 0] = $21_1;
    HEAP8[($20_1 + 1 | 0) >> 0] = $21_1 >>> 8 | 0;
    break block2;
   }
   $5_1 = $5_1 - 1 | 0;
   HEAP8[($5_1 + ($6_1 + 6 | 0) | 0) >> 0] = $4_1 | 48 | 0;
  }
  scratch_9 = $6($3_1 | 0, 1 | 0, 0 | 0, ($6_1 + 6 | 0) + $5_1 | 0 | 0, 10 - $5_1 | 0 | 0) | 0;
  global$0 = $6_1 + 16 | 0;
  return scratch_9 | 0;
 }
 
 function $63($0_1) {
  $0_1 = $0_1 | 0;
  global$0 = $0_1 + global$0 | 0;
  return global$0 | 0;
 }
 
 function $64($2_1, $3_1) {
  $2_1 = $2_1 | 0;
  $3_1 = $3_1 | 0;
  var $5_1 = 0, $6_1 = 0, $4_1 = 0, scratch = 0, scratch_6 = 0;
  scratch = HEAP32[$2_1 >> 2] | 0;
  $6_1 = global$0 - 128 | 0;
  global$0 = $6_1;
  $2_1 = HEAPU8[scratch >> 0] | 0;
  label : while (1) {
   $5_1 = $2_1 & 15 | 0;
   HEAP8[(($4_1 + $6_1 | 0) + 127 | 0) >> 0] = $5_1 >>> 0 < 10 >>> 0 ? $5_1 | 48 | 0 : $5_1 + 87 | 0;
   $4_1 = $4_1 - 1 | 0;
   $5_1 = $2_1;
   $2_1 = $5_1 >>> 4 | 0;
   if ($5_1 >>> 0 > 15 >>> 0) {
    continue label
   }
   break label;
  };
  scratch_6 = $6($3_1 | 0, 1050895 | 0, 2 | 0, ($4_1 + $6_1 | 0) + 128 | 0 | 0, 0 - $4_1 | 0 | 0) | 0;
  global$0 = $6_1 + 128 | 0;
  return scratch_6 | 0;
 }
 
 function $65($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  return $9($0_1 | 0, 1050180 | 0, $1_1 | 0) | 0 | 0;
 }
 
 function $66($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var i64toi32_i32$0 = 0, i64toi32_i32$2 = 0, i64toi32_i32$1 = 0, $4_1 = 0;
  i64toi32_i32$2 = $1_1;
  i64toi32_i32$0 = HEAP32[i64toi32_i32$2 >> 2] | 0;
  i64toi32_i32$1 = HEAP32[(i64toi32_i32$2 + 4 | 0) >> 2] | 0;
  $4_1 = i64toi32_i32$0;
  i64toi32_i32$0 = $0_1;
  HEAP32[i64toi32_i32$0 >> 2] = $4_1;
  HEAP32[(i64toi32_i32$0 + 4 | 0) >> 2] = i64toi32_i32$1;
 }
 
 function $67($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  return $9($0_1 | 0, 1050572 | 0, $1_1 | 0) | 0 | 0;
 }
 
 function $68($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  return $52($1_1 | 0, 1050564 | 0, 5 | 0) | 0 | 0;
 }
 
 function $69($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  var $2_1 = 0;
  $2_1 = $0_1;
  $0_1 = HEAP32[1051140 >> 2] | 0;
  FUNCTION_TABLE[($0_1 ? $0_1 : 7) | 0]($2_1, $1_1);
  wasm2js_trap();
 }
 
 function $70($0_1, $1_1) {
  $0_1 = $0_1 | 0;
  $1_1 = $1_1 | 0;
  HEAP32[$0_1 >> 2] = 0;
 }
 
 function __wasm_ctz_i32(var$0) {
  var$0 = var$0 | 0;
  if (var$0) {
   return 31 - Math_clz32((var$0 + -1 | 0) ^ var$0 | 0) | 0 | 0
  }
  return 32 | 0;
 }
 
 function __wasm_popcnt_i32(var$0) {
  var$0 = var$0 | 0;
  var var$1 = 0, $5_1 = 0;
  label$1 : {
   label$2 : while (1) {
    $5_1 = var$1;
    if (!var$0) {
     break label$1
    }
    var$0 = var$0 & (var$0 - 1 | 0) | 0;
    var$1 = var$1 + 1 | 0;
    continue label$2;
   };
  }
  return $5_1 | 0;
 }
 
 function __wasm_rotl_i32(var$0, var$1) {
  var$0 = var$0 | 0;
  var$1 = var$1 | 0;
  var var$2 = 0;
  var$2 = var$1 & 31 | 0;
  var$1 = (0 - var$1 | 0) & 31 | 0;
  return ((-1 >>> var$2 | 0) & var$0 | 0) << var$2 | 0 | (((-1 << var$1 | 0) & var$0 | 0) >>> var$1 | 0) | 0 | 0;
 }
 
 bufferView = HEAPU8;
 initActiveSegments(imports);
 var FUNCTION_TABLE = [null, $54, $29, $44, $35, $64, $62, $34, $48, $36, $17, $65, $56, $57, $59, $38, $58, $66, $47, $32, $20, $25, $70, $48, $39, $16, $67, $68, $53, $60];
 function __wasm_memory_size() {
  return buffer.byteLength >> 16;
 }
 
 function __wasm_memory_grow(pagesToAdd) {
  pagesToAdd = pagesToAdd | 0;
  var oldPages = __wasm_memory_size() | 0;
  var newPages = oldPages + pagesToAdd | 0;
  if ((oldPages < newPages) && (newPages < 65536)) {
   var newBuffer = new ArrayBuffer(newPages << 16);
   var newHEAP8 = new Int8Array(newBuffer);
   newHEAP8.set(HEAP8);
   HEAP8 = new Int8Array(newBuffer);
   HEAP16 = new Int16Array(newBuffer);
   HEAP32 = new Int32Array(newBuffer);
   HEAPU8 = new Uint8Array(newBuffer);
   HEAPU16 = new Uint16Array(newBuffer);
   HEAPU32 = new Uint32Array(newBuffer);
   HEAPF32 = new Float32Array(newBuffer);
   HEAPF64 = new Float64Array(newBuffer);
   buffer = newBuffer;
   bufferView = HEAPU8;
  }
  return oldPages;
 }
 
 return {
  "memory": Object.create(Object.prototype, {
   "grow": {
    "value": __wasm_memory_grow
   }, 
   "buffer": {
    "get": function () {
     return buffer;
    }
    
   }
  }), 
  "get_token_rnd": $3, 
  "get_signature": $1, 
  "__wbindgen_malloc": $41, 
  "__wbindgen_realloc": $43, 
  "__wbindgen_free": $51, 
  "__wbindgen_add_to_stack_pointer": $63
 };
}

var retasmFunc = asmFunc({
  "wbg": wbg,
});
var memory = retasmFunc.memory;
var get_token_rnd = retasmFunc.get_token_rnd;
var get_signature = retasmFunc.get_signature;
var __wbindgen_malloc = retasmFunc.__wbindgen_malloc;
var __wbindgen_realloc = retasmFunc.__wbindgen_realloc;
var __wbindgen_free = retasmFunc.__wbindgen_free;
var __wbindgen_add_to_stack_pointer = retasmFunc.__wbindgen_add_to_stack_pointer;

return {memory:memory,get_token_rnd:get_token_rnd,get_signature:get_signature,__wbindgen_malloc:__wbindgen_malloc,__wbindgen_free:__wbindgen_free,__wbindgen_add_to_stack_pointer:__wbindgen_add_to_stack_pointer};
})();
global.__W2JS__=__W2JS__;
})(typeof window!=="undefined"?window:this);

  var ex = global.__W2JS__;
  if (!ex || !ex.memory || typeof ex.get_token_rnd !== "function" || typeof ex.get_signature !== "function")
    throw new Error("签名模块（纯 JS 等价实现）未就绪");
  mem = ex.memory; refresh();
  expMalloc = ex.__wbindgen_malloc; expFree = ex.__wbindgen_free;
  expAddStack = ex.__wbindgen_add_to_stack_pointer;
  if (typeof expMalloc !== "function" || typeof expFree !== "function" || typeof expAddStack !== "function")
    throw new Error("签名模块缺少内存三件套导出");

  var STACK_SLOT = 16;
  function callExportToString(fn) {
    var sp = expAddStack(-STACK_SLOT), ptr = 0, len = 0, result = "";
    try {
      fn(sp);
      ptr = readU32(sp); len = readU32(sp + 4);
      if (len > 0 && len <= 4096) result = utf8Decode(ptr, len);
    } finally {
      try { if (ptr || len) expFree(ptr, len, 1); } catch (e) {}
      expAddStack(STACK_SLOT);
    }
    if (result === "") throw new Error("签名模块返回空值（查表未命中或输入缺失）");
    return result;
  }
  function tokenRnd(guid, timestampMs) {
    STATE["cctvh5openapi.state.guid"] = String(guid == null ? "" : guid);
    STATE["cctvh5openapi.state.ts"] = String(timestampMs == null ? "" : timestampMs);
    return callExportToString(ex.get_token_rnd);
  }
  function sign(guid, token, input) {
    STATE["cctvh5openapi.state.guid"] = String(guid == null ? "" : guid);
    STATE["cctvh5openapi.state.token"] = String(token == null ? "" : token);
    STATE["cctvh5openapi.state.input"] = String(input == null ? "" : input);
    return callExportToString(ex.get_signature);
  }
  global.__YSP_SIGN__ = { tokenRnd: tokenRnd, sign: sign };
})(typeof window !== "undefined" ? window : this);

/**
 * ysp_v2.js —— iLaTV v223「POST 同步桥」专用央视频取址草稿
 *
 * 用法：
 *   js:https://<你的直链>/ysp_v2.js?id=cctv1
 *   ?id= 支持频道表名 / livepid / cnlid:livepid，与旧 ysp.js 同款。
 *
 * 与旧 ysp.js 的区别：不再走 2021 年网页版 liveinfo 8.1 的 GET 接口，
 * 改走 PC 版三步协议（口径来自 NativeWasmTv 的
 * YangshipinApiPayload / YangshipinNativeResolver，逐项翻译为纯 JS）：
 *   POST player-api.yangshipin.cn/v1/player/auth
 *   GET  h5access.yangshipin.cn/web/open/token
 *   POST player-api.yangshipin.cn/v1/player/get_live_info
 *   → data.playurl（+ extended_param）
 *
 * 依赖工程侧 v223 的两个桥：
 *   ku9.get(u, h)          GET  文本（v212 已有，行为未变）
 *   ku9.post(u, h, body)   POST 文本（v223 新增，共用同一套白名单 / 8s / 512KB）
 *
 * ★ 唯一未封口处：tokenRnd(guid, ts) 与 sign(guid, token, input) 在官方里
 *   是 native 签名。本脚本不假装有，统一走可注入钩子 __YSP_SIGN__：
 *     window.__YSP_SIGN__ = {
 *       tokenRnd: function(guid, tsMs){ ... },
 *       sign:     function(guid, token, input){ ... }
 *     };
 *   未注入时明确抛错，不会静默返回坏地址。WASM 模块建议以 base64 文本
 *   由 ku9.get 取回再 atob → Uint8Array → WebAssembly.instantiate，
 *   环境桩参考 TvWasm/cjs 的 sites/yangshipin.cn/scripts/import-hook.js。
 *
 * 边界：站点按设备/IP 计数风控，请勿高频换台；出地址有短租约，每次起播现算。
 *       本文件是待实机校准的草稿，不是已验证可播的成品。
 */
(function (global) {
  'use strict';

  // ---------------------------------------------------------------- 频道表
  // [cnlid, livepid]。与旧 ysp.js 完全一致；想加台在表尾补一行即可。
  var CH = {
    'cctv1':      [2000210103, 600001859],
    'cctv2':      [2000203603, 600001800],
    'cctv3':      [2000203803, 600001801],
    'cctv4':      [2000204803, 600001814],
    'cctv5':      [2000205103, 600001818],
    'cctv5p':     [2000204503, 600001817],
    'cctv6':      [2000203303, 600108442],
    'cctv7':      [2000510003, 600004092],
    'cctv8':      [2000203903, 600001803],
    'cctv9':      [2000499403, 600004078],
    'cctv10':     [2000203503, 600001805],
    'cctv11':     [2000204103, 600001806],
    'cctv12':     [2000202603, 600001807],
    'cctv13':     [2000204603, 600001811],
    'cctv14':     [2000204403, 600001809],
    'cctv15':     [2000205003, 600001808],
    'cctv16':     [2012375003, 600001815],
    'cctv17':     [2000204203, 600001810],
    'cctv4k':     [2000266303, 600002264],
    'cctv8k':     [2020603401, 600156816],
    'cctv16-4k':  [2012492303, 600099502],
    'cgtn':       [2001656803, 600001817]
  };
  var BY_PID = {};
  for (var ck in CH) if (Object.prototype.hasOwnProperty.call(CH, ck))
    BY_PID[String(CH[ck][1])] = CH[ck];

  // ---------------------------------------------------------------- 常量
  var APP_ID = '519748109';
  var APP_VERSION = 'V1.0.0';
  var PLATFORM = '5910204';
  var AUTH_SALT = 'n@7QKk%YeSjfw%22';
  var LIVE_SALT = '0f$IVHi9Qno?G';
  var CKEY_KEY = '48e5918a74ae21c972b90cce8af6c8be';
  var CKEY_IV  = '9a7e7d23610266b1d9fbf98581384d92';
  var TICKET_KEY = '6a70e9ac007ccc384c28a88dfd2211decb66494bca83bd6178f85732b2eacc9594e4e5ab720ec3a43e87b3c72b86192ff0dfea8fa8f47794d8792668438c';
  var UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
         + '(KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36';
  var API = 'https://player-api.yangshipin.cn/v1/player/';
  var RANDOM_CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var SDK_ORDER = ['adjust', 'app_version', 'appVer', 'channel', 'cKey', 'cmd',
    'cnlid', 'defn', 'devid', 'dtype', 'encryptVer', 'guid', 'livepid',
    'otype', 'platform', 'sphttps', 'stream'];

  function enc(v) { return encodeURIComponent(String(v)); }
  function randomText(n) {
    var s = '';
    while (s.length < n) s += RANDOM_CHARS.charAt(Math.floor(Math.random() * RANDOM_CHARS.length));
    return s;
  }
  function createGuid(timeMs) {
    var p = BigIntLike36(timeMs);
    if (p.length > 8) p = p.substring(p.length - 8);
    var v = p + '_';
    while (v.length < 20) v += RANDOM_CHARS.charAt(Math.floor(Math.random() * 36));
    return v.substring(0, 20);
  }
  function BigIntLike36(n) {
    var s = '';
    n = Math.floor(n);
    if (n === 0) return '0';
    while (n > 0) { s = '0123456789abcdefghijklmnopqrstuvwxyz'.charAt(n % 36) + s; n = Math.floor(n / 36); }
    return s;
  }
  function joinSorted(map) {
    var keys = [], i;
    for (var k in map) if (Object.prototype.hasOwnProperty.call(map, k)) keys.push(k);
    keys.sort();
    var out = [];
    for (i = 0; i < keys.length; i++) out.push(keys[i] + '=' + map[keys[i]]);
    return out.join('&');
  }
  function hex(bytes, upper) {
    var d = upper ? '0123456789ABCDEF' : '0123456789abcdef', s = '';
    for (var i = 0; i < bytes.length; i++)
      s += d.charAt((bytes[i] >>> 4) & 15) + d.charAt(bytes[i] & 15);
    return s;
  }
  function hexBytes(h) {
    var o = [];
    for (var i = 0; i < h.length; i += 2) o.push(parseInt(h.substr(i, 2), 16));
    return o;
  }
  function utf8Bytes(s) {
    var t = unescape(encodeURIComponent(s)), o = [];
    for (var i = 0; i < t.length; i++) o.push(t.charCodeAt(i) & 0xff);
    return o;
  }

  // ---------------------------------------------------------------- MD5
  var MD5_S = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
  var MD5_K = [];
  for (var mi = 0; mi < 64; mi++)
    MD5_K.push(Math.floor(Math.abs(Math.sin(mi + 1)) * 0x100000000) >>> 0);
  function rotl(x, n) { return ((x << n) | (x >>> (32 - n))) >>> 0; }
  function md5(text) {
    var b = utf8Bytes(text), bitLen = b.length * 8;
    b.push(0x80);
    while (b.length % 64 !== 56) b.push(0);
    var lo = bitLen >>> 0, hi = Math.floor(bitLen / 0x100000000);
    for (var q = 0; q < 4; q++) b.push((lo >>> (8 * q)) & 0xff);
    for (q = 0; q < 4; q++) b.push((hi >>> (8 * q)) & 0xff);
    var a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
    for (var off = 0; off < b.length; off += 64) {
      var M = [];
      for (var j = 0; j < 16; j++)
        M.push((b[off + 4 * j] | (b[off + 4 * j + 1] << 8)
          | (b[off + 4 * j + 2] << 16) | (b[off + 4 * j + 3] << 24)) >>> 0);
      var A = a0, B = b0, C = c0, D = d0, F, g;
      for (var i = 0; i < 64; i++) {
        if (i < 16) { F = (B & C) | (~B & D); g = i; }
        else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
        else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
        else { F = C ^ (B | ~D); g = (7 * i) % 16; }
        F = (F + A + MD5_K[i] + M[g]) | 0;
        A = D; D = C; C = B;
        B = (B + rotl(F, MD5_S[i])) | 0;
      }
      a0 = (a0 + A) | 0; b0 = (b0 + B) | 0;
      c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
    }
    var out = [];
    [a0, b0, c0, d0].forEach(function (v) {
      for (var q2 = 0; q2 < 4; q2++) out.push((v >>> (8 * q2)) & 0xff);
    });
    return hex(out, false);
  }

  // ---------------------------------------------------------------- AES-128-CBC / PKCS7
  var SBOX = null;
  function gmul(a, b) {
    var r = 0;
    for (var i = 0; i < 8; i++) {
      if (b & 1) r ^= a;
      var h = a & 0x80;
      a = (a << 1) & 0xff;
      if (h) a ^= 0x1b;
      b >>= 1;
    }
    return r;
  }
  function rotl8(v, n) { return ((v << n) | (v >>> (8 - n))) & 0xff; }
  function buildSbox() {
    if (SBOX) return SBOX;
    var s = new Array(256);
    s[0] = 0x63;
    for (var a = 1; a < 256; a++) {
      var inv = 0;
      for (var b = 1; b < 256; b++) if (gmul(a, b) === 1) { inv = b; break; }
      s[a] = inv ^ rotl8(inv, 1) ^ rotl8(inv, 2) ^ rotl8(inv, 3) ^ rotl8(inv, 4) ^ 0x63;
    }
    SBOX = s;
    return s;
  }
  function xtime(a) { return ((a << 1) ^ ((a >> 7) * 0x1b)) & 0xff; }
  function expandKey(key) {
    var S = buildSbox(), w = [], i;
    for (i = 0; i < 4; i++) w.push([key[4 * i], key[4 * i + 1], key[4 * i + 2], key[4 * i + 3]]);
    var rcon = 1;
    for (i = 4; i < 44; i++) {
      var t = w[i - 1].slice();
      if (i % 4 === 0) { t = [S[t[1]] ^ rcon, S[t[2]], S[t[3]], S[t[0]]]; rcon = xtime(rcon); }
      var r = [];
      for (var j = 0; j < 4; j++) r[j] = w[i - 4][j] ^ t[j];
      w.push(r);
    }
    return w;
  }
  function addRoundKey(s, w, rk) {
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) s[c * 4 + r] ^= w[rk + c][r];
  }
  function mixColumns(s) {
    for (var c = 0; c < 4; c++) {
      var a = [s[c * 4], s[c * 4 + 1], s[c * 4 + 2], s[c * 4 + 3]];
      s[c * 4]     = gmul(a[0], 2) ^ gmul(a[1], 3) ^ a[2] ^ a[3];
      s[c * 4 + 1] = a[0] ^ gmul(a[1], 2) ^ gmul(a[2], 3) ^ a[3];
      s[c * 4 + 2] = a[0] ^ a[1] ^ gmul(a[2], 2) ^ gmul(a[3], 3);
      s[c * 4 + 3] = gmul(a[0], 3) ^ a[1] ^ a[2] ^ gmul(a[3], 2);
    }
  }
  function encryptBlock(b, w) {
    var S = buildSbox(), s = b.slice(), r, i, c, r2, t;
    addRoundKey(s, w, 0);
    for (r = 1; r <= 10; r++) {
      for (i = 0; i < 16; i++) s[i] = S[s[i]];
      t = s.slice();
      for (r2 = 1; r2 < 4; r2++) for (c = 0; c < 4; c++) s[c * 4 + r2] = t[((c + r2) % 4) * 4 + r2];
      if (r < 10) mixColumns(s);
      addRoundKey(s, w, r * 4);
    }
    return s;
  }
  function aesCbcPkcs7Hex(str, keyHex, ivHex) {
    var b = utf8Bytes(str), pad = 16 - (b.length % 16), i;
    for (i = 0; i < pad; i++) b.push(pad);
    var w = expandKey(hexBytes(keyHex)), prev = hexBytes(ivHex), out = '';
    for (var off = 0; off < b.length; off += 16) {
      var blk = [];
      for (i = 0; i < 16; i++) blk.push(b[off + i] ^ prev[i]);
      var e = encryptBlock(blk, w);
      for (i = 0; i < 16; i++) out += (e[i] < 16 ? '0' : '') + e[i].toString(16);
      prev = e;
    }
    return out.toUpperCase();
  }
  function qn(s) {
    var u = 0;
    for (var i = 0; i < s.length; i++) { u = (u << 5) - u + s.charCodeAt(i); u = u | 0; }
    return String(u);
  }
  function createCKey(cnlid, guid, seconds) {
    var base = '|' + cnlid + '|' + seconds + '|mg3c3b04ba|' + APP_VERSION + '|' + guid
      + '|' + PLATFORM + '|https://www.yangshipin.c'
      + '|mozilla/5.0 (windows nt ||Mozilla|Netscape|Win32|';
    return '--01' + aesCbcPkcs7Hex('|' + qn(base) + base, CKEY_KEY, CKEY_IV);
  }

  // ---------------------------------------------------------------- 载荷
  function makePayload(ch, serverMs, defn) {
    var guid = createGuid(serverMs);
    return {
      guid: guid,
      ticketRandom: randomText(10),
      requestId: '999999' + randomText(10) + serverMs,
      liveRandom: randomText(10),
      defn: defn,
      ch: ch
    };
  }
  function authBody(p) {
    var m = { appid: 'ysp_pc', guid: p.guid, pid: String(p.ch[1]), rand_str: randomText(10) };
    return 'pid=' + enc(m.pid) + '&guid=' + enc(m.guid) + '&appid=' + enc(m.appid)
      + '&rand_str=' + enc(m.rand_str) + '&signature=' + md5(joinSorted(m) + AUTH_SALT);
  }
  function liveBody(p, seconds) {
    var m = {
      cnlid: String(p.ch[0]), livepid: String(p.ch[1]), stream: '2', guid: p.guid,
      cKey: createCKey(String(p.ch[0]), p.guid, seconds), adjust: '1', sphttps: '1',
      platform: PLATFORM, cmd: '2', encryptVer: '8.1', dtype: '1', devid: 'devid',
      otype: 'ojson', appVer: APP_VERSION, app_version: APP_VERSION,
      channel: 'ysp_tx', defn: p.defn, rand_str: p.liveRandom
    };
    var body = JSON.parse(JSON.stringify(m));
    body.adjust = 1;
    body.signature = md5(joinSorted(m) + LIVE_SALT);
    return JSON.stringify(body);
  }
  function sdkInput(body) {
    var o = JSON.parse(body), parts = [];
    for (var i = 0; i < SDK_ORDER.length; i++)
      parts.push(SDK_ORDER[i] + '=' + (o[SDK_ORDER[i]] == null ? '' : String(o[SDK_ORDER[i]])));
    return md5(parts.join('&'));
  }
  function ticket(p, seconds) {
    var plain = p.ch[1] + '&' + seconds + '&' + p.guid + '&' + APP_ID + '&' + p.ticketRandom;
    var out = '';
    for (var i = 0; i < plain.length; i++) {
      var key = (i * 2 + 2 <= TICKET_KEY.length)
        ? parseInt(TICKET_KEY.substring(i * 2, i * 2 + 2), 16) : 0;
      var b = plain.charCodeAt(i) ^ key;
      out += (b < 16 ? '0' : '') + b.toString(16);
    }
    return out;
  }
  function headers(p, json) {
    return {
      'User-Agent': UA,
      'Origin': 'https://www.yangshipin.cn',
      'Referer': 'https://www.yangshipin.cn/',
      'Accept': 'application/json, text/plain, */*',
      'Content-Type': json ? 'application/json;charset=UTF-8'
        : 'application/x-www-form-urlencoded;charset=UTF-8',
      'yspappid': APP_ID,
      'Cookie': 'guid=' + p.guid + '; versionName=99.99.99; versionCode=999999; '
        + 'vplatform=109; platformVersion=Chrome; deviceModel=148; newLogin=1; '
        + 'pc_version=1.1.16; ysp_uinfo_pc=; nseqId=1; nrequest-id=' + p.requestId
    };
  }

  // ---------------------------------------------------------------- 桥与签名钩子
  function req(method, u, h, body) {
    var t = method === 'POST' ? ku9.post(u, h, body) : ku9.get(u, h);
    if (!t) throw new Error('央视频 ' + method + ' 请求失败（同步桥返回空）：' + u.split('?')[0]);
    var j;
    try { j = JSON.parse(t); } catch (e) { throw new Error('央视频响应非 JSON：' + u.split('?')[0]); }
    return j;
  }
  function signer() {
    var s = global.__YSP_SIGN__;
    if (!s || typeof s.tokenRnd !== 'function' || typeof s.sign !== 'function')
      throw new Error('缺少 __YSP_SIGN__ 签名钩子（tokenRnd / sign）：需注入站点 WASM 签名实现');
    return s;
  }
  function validUrl(u) {
    return typeof u === 'string' && /^https?:\/\//.test(u) && u.indexOf('.m3u8') >= 0;
  }
  /** 在 data 里宽取一条可用 HLS：playurl 优先，再递归两层（含数组、lr 线路表）。 */
  function scan(o, depth) {
    if (!o || typeof o !== 'object' || depth > 4) return '';
    if (Object.prototype.hasOwnProperty.call(o, 'playurl') && validUrl(o.playurl)) return o.playurl;
    for (var k in o) {
      if (!Object.prototype.hasOwnProperty.call(o, k)) continue;
      var v = o[k];
      if (validUrl(v)) return v;
      if (v && typeof v === 'object') {
        var r = scan(v, depth + 1);
        if (r) return r;
      }
    }
    return '';
  }
  function pickUrl(d) { return scan(d, 0); }

  // ---------------------------------------------------------------- 三步
  function resolve(p, nowMs) {
    var h0 = headers(p, false);
    var auth = req('POST', API + 'auth', h0, authBody(p));
    var data = auth && auth.data;
    if (!auth || auth.code !== 0 || !data || !data.token || !data.ts)
      throw new Error('央视频认证未返回 token/时间（code=' + (auth && auth.code) + '）');
    var playerToken = String(data.token);
    var sec = Number(data.ts);
    // 参考实现 YangshipinNativeResolver：设备钟偏差 >60s 不得沿用旧身份做 SDK 签名，
    // 用服务器时间重建 guid/requestId 并重新 auth（原来缺这一步）。
    if (Math.abs(sec * 1000 - nowMs) > 60000) {
      p = makePayload(p.ch, sec * 1000, p.defn);
      h0 = headers(p, false);
      auth = req('POST', API + 'auth', h0, authBody(p));
      data = auth && auth.data;
      if (!auth || auth.code !== 0 || !data || !data.token || !data.ts)
        throw new Error('央视频校时认证失败（code=' + (auth && auth.code) + '）');
      sec = Number(data.ts);
    }
    var timestampMs = String(sec * 1000);
    var s = signer();
    var rnd = s.tokenRnd(p.guid, timestampMs);
    if (!rnd) throw new Error('央视频签名随机数为空');

    var tokenUrl = 'https://h5access.yangshipin.cn/web/open/token?yspappid=' + APP_ID
      + '&guid=' + enc(p.guid)
      + '&vappid=59306155&vsecret=b42702bf7309a179d102f3d51b1add2fda0bc7ada64cb801'
      + '&raw=1&version=v1&ts=' + timestampMs + '&rnd=' + enc(rnd);
    var tk = req('GET', tokenUrl, h0, null);
    if (!tk || tk.ret !== 0 || !tk.data || !tk.data.token)
      throw new Error('央视频 SDK token 为空');

    var body = liveBody(p, sec);
    var input = sdkInput(body);
    var fullInput = input + '-' + p.guid + '-1-' + p.requestId;
    var sig = s.sign(p.guid, String(tk.data.token), fullInput);
    if (!sig) throw new Error('央视频 SDK 签名为空');

    var h = headers(p, true);
    h['yspplayertoken'] = playerToken;
    h['yspticket'] = ticket(p, sec);
    h['seqid'] = '1';
    h['request-id'] = p.requestId;
    h['yspsdkinput'] = input;
    h['yspsdksign'] = sig + '-' + fullInput;

    var live = req('POST', API + 'get_live_info', h, body);
    var d = live && live.data;
    var u = pickUrl(d);
    if (!live || live.code !== 0 || !validUrl(u)) {
      var ic = d ? d.code : '';
      var ie = d ? String(d.errinfo || '') : '';
      throw new Error('软失败 c=' + ic + ' err=' + ie.slice(0, 20)
        + ' u=' + String(d && d.playurl || '').slice(0, 12));
    }
    if (d.extended_param && String(u).indexOf(String(d.extended_param)) < 0)
      u += String(d.extended_param);
    return u;
  }

  // ---------------------------------------------------------------- 入口
  function param(u, name) {
    var q = String(u || '').split('?')[1] || '', ps = q.split('&');
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i].split('=');
      if (decodeURIComponent(p[0]) === name)
        return decodeURIComponent((p[1] || '').replace(/\+/g, ' '));
    }
    return '';
  }
  function resolveChannel(id) {
    if (!id) throw new Error('缺少 ?id= 频道参数');
    var pair = id.split(':');
    if (pair.length === 2 && /^\d{8,12}$/.test(pair[0]) && /^\d{6,12}$/.test(pair[1]))
      return [pair[0], pair[1]];
    if (CH[id.toLowerCase()]) return CH[id.toLowerCase()];
    if (BY_PID[id]) return BY_PID[id];
    throw new Error('未知频道：' + id + '（可用表内名称 / livepid / cnlid:livepid）');
  }
  function main(item) {
    var id = param(item && item.url, 'id') || param(item && item.url, 'pid');
    var ch = resolveChannel(id);
    var now = Date.now();
    var p = makePayload(ch, now, 'fhd');
    return { url: resolve(p, now) };
  }

  global.main = main;
  global.__YSPV2__ = { md5: md5, createCKey: createCKey, liveBody: liveBody,
    sdkInput: sdkInput, ticket: ticket, headers: headers, resolveChannel: resolveChannel };
})(typeof window !== 'undefined' ? window : this);
