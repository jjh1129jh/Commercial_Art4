/************************************ */
/*** utilx.js *********************** */
/************************************ */

/************************************ */
/*** Static Class ******************* */
/*** 사용하는 부분보다 앞에 작성 ****** */
/************************************ */

(function ($) {
  // tagx: 주요 선택자 정리
  var tagx = tagx || (function () {
    // function
    const nodot = function (_key) {
      if (typeof _key !== "string") return _key;

      _key = utilx.trim(_key);
      return String(_key).charAt(0) == "." ? _key.substring(1) : _key;
    };
    const dot = function (_key) {
      if (typeof _key !== "string") return _key;

      // trim
      _key = String(_key)
        .replace(/(^\s*)|(\s*$)/g, "")
        .replace(/(^'*)|('*$)/g, "")
        .replace(/(^"*)|("*$)/g, "");

      return _noThanx(_key) ? _key : `.${_key}`;

      function _noThanx(_key) {
        if (String(_key) == "") return true;
        if (String(_key).charAt(0) == ".") return true;
        if (String(_key).charAt(0) == "#") return true;
        if (String(_key).toLowerCase() == "div") return true;
        if (String(_key).toLowerCase() == "span") return true;
        if (String(_key).toLowerCase() == "button") return true;
        if (String(_key).toLowerCase() == "p") return true;
        if (String(_key).toLowerCase() == "input") return true;
        return false;
      }
    };
    // 여러개의 class명 구성. 같은 상위는 앞에 "=" 사용
    const dot2 = function (...args) {
      let t = [];
      args.forEach(function (_m) {
        if (typeof _m == "string") {
          _m = utilx.trim(_m);
          if (_m.charAt(0) == "=") {
            t[t.length - 1] += tagx.dot(_m.substring(1));
          } else t.push(tagx.dot(_m));
        } else {
          t.push(typeof _m);
        }
      });
      return t.join(" ");
    };

    return {
      isCharactor: ".isCharactor",

      nodot: nodot,
      dot: dot,
      dot2: dot2,
    };
  })();

  // utilx: 작업자가 사용할 수 있도록 메소드 제공이 목적
  var utilx = utilx || (function () {
    // dtZoom: dtZoom
    const dtZoom = function() {
      let z = 1;

      try{
        z = parent.ZOOMVALUE != null ? parent.ZOOMVALUE : (window.scale = window.scale || 1);
      }
      catch (error) {
        z = window.scale = window.scale || 1;
      }
      return z;
    }

    // detect: 플랫폼 체크 (DTCAliperSensor.js에서 차용)
    const detect = {
      regexCheck : function (regexString) {
        return (regexString).test(navigator.userAgent);
      },
      isWindows : function () {
        return this.regexCheck(/(windows\sphone(?:\sos)*|windows\smobile|windows)[\s\/]?([ntce\d\.\s]+\w)/i);
      },
      isWinRT : function () {
        return this.regexCheck(/(windows)\snt\s6\.2;\s(arm)/i);	
      },
      isWin10 : function () {
        return this.regexCheck(/(edge)\/((\d+)?[\w\.]+)/i);
      },
      isiOS : function () {
        return this.regexCheck(/(ip[honead]+)(?:.*os\s([\w]+)*\slike\smac|;\sopera)/i);
      },
      isiPad : function () {
        return (this.regexCheck(/(ipad+)(?:.*os\s([\w]+)*\slike\smac|;\sopera)/i) || (!this.isiOS() && this.regexCheck(/(macintosh)/i) && navigator.maxTouchPoints > 0));
      },
      isMac : function () {
        return this.regexCheck(/(macintosh|mac(?=_powerpc)\s)/i);	
      },
      isAndroid : function () {
        return this.regexCheck(/(android|webos|palm\sos|qnx|bada|rim\stablet\sos|meego|contiki)[\/\s-]?([\w\.]+)*/i);		
      },
      isLinux : function () {
        return this.regexCheck(/(joli|[kxln]?ubuntu|debian|[open]*suse|gentoo|(?=\s)arch|slackware|fedora|mandriva|centos|pclinuxos|redhat|zenwalk|linpus)[\/\s-]?([\w\.-]+)*/i);			
      },
      isMobile: function () {
        return (this.isAndroid() || this.isiOS());
      },
      isTouch: function () {
        return 'ontouchstart' in window;
      },
      getPlatform : function () {
        let platform = 'unknown';
        if (this.isWindows()) {
          platform = 'WIN';
        }
        if (this.isWinRT()) {
          platform = "WINRT";
        }
        if (this.isWin10()) {
          platform = 'EDGE';
        }
        if (this.isiOS()) {
          platform = 'IOS';
        } 
        if (this.isMac()) {
          platform = 'MAC';
        } 
        if (this.isAndroid()) {
          platform = 'ANDROID';
        } 
        if (this.isLinux()) {
          platform = 'LINUX';
        } 		
        return platform;
      }
    }

    // fn: 프레임워크 유틸
    const fn = (function() {
      const methodList = ["reset", "destroy", "okAnswer", "showAnswer"];
      const table = [
        {attr: "data-input-area", fn: "inputArea", method: [...methodList, "getValue", "getAnswer", "setDisable", "setFocus"]},
        {attr: "data-draggable", fn: "draggable", method: methodList},
        {attr: "data-drawline", fn: "drawline", method: methodList}
      ];

      function hasIt(_$m, _attr) {
        _$m = utilx.check$(_$m);
  
        if(utilx.exist$(_$m)) {
          if(_attr != null) {
            if(_$m.hasAttr$(_attr)) return true;
            else return utilx.exist$(_$m.find(`*[${_attr}]`));
          }
          else {
            for(let k in table) {
              if(_$m.hasAttr$(table[k].attr)) return true;
              else return utilx.exist$(_$m.find(`*[${table[k].attr}]`));
            }
          }
        }
        return false;
      }
  
      function getIt(_$m, _attr) {
        _$m = utilx.check$(_$m);
  
        if(_attr == null) _attr = getAttr.call(this, _$m);
        if(_attr == null) return null;
        
        if(hasIt.call(this, _$m, _attr)) {
          return (_$m.hasAttr$(_attr)) ?  _$m : _$m.find(`*[${_attr}]`);
        }
        return null;
      }

      function getData(_attr) {
        for(let i=0; i<table.length; ++i) {
          if(table[i].attr == _attr) return table[i];
        }
        return null;
      }

      function getAttr(_$m) {
        _$m = utilx.check$(_$m);
  
        if(utilx.exist$(_$m)) {
          for(let k in table) {
            if(hasIt.call(this, _$m, table[k].attr)) return table[k].attr;
          }
        }
        return null;
      }
  
      function hasMethod(_attr, _method) {
        const o = getData.call(this, _attr);
        return o != null && o.method != null && Array.isArray(o.method) && o.method.includes(_method);
      }

      function _do(_$m, _method, _o) {
        let _name = "";
        if(typeof _$m == "string") _name = utilx.nodot(_$m);
        else if(utilx.exist$(_$m)) _name = _$m.attr("class");

        _$m = utilx.check$(_$m);

        const _attr = getAttr.call(this, _$m);

        if(hasIt.call(this, _$m, _attr)) {
          if(hasMethod.call(this, _attr, _method)) {
            getIt.call(this, _$m, _attr)[getData.call(this, _attr).fn](_method, _o);
            return true;
          }
        }

        Debug.warning(`[utilx.fn] 지정한 개체와 함수를 확인하세요.`, `클래스="${_name}"`, `: 선택자="${_attr}"`, `: 함수="${_method}"`);
        return false;
      }

      function _callback(_$m, _method) {
        let output;
        _do.call(this, _$m, _method, (_o)=>{ output = _o; });
        return output;
      }

      return {
        do: _do,
        return: _callback,
        reset: function(_$m) {
          _do.call(this, _$m, "reset");
        },
        showAnswer: function(_$m) {
          _do.call(this, _$m, "showAnswer");
        },
        okAnswer: function(_$m) {
          return _callback.call(this, _$m, "okAnswer");
        },
      }
    })();

    /////////////////////////////////////////////////////////////////////

    // check$: 문자값이면 $로 바꿔줌
    const check$ = function (_q) {
      if (typeof _q == "string") _q = $(_q);
      return _q;
    };

    // exist$: $이 null인지 아닌지 판별
    const exist$ = function (_$m) {
      //return _$m != null && _$m.length > 0;
      return (_$m instanceof jQuery) && _$m.length > 0;
    };

    // limitInput: 글자 제한 (input:text)
    const limitInput = function (_$m, _limit) {
      _$m = utilx.check$(_$m);
      if (!utilx.exist$(_$m)) return _$m;

      let limit = 1;
      if (_limit != null && parseInt(_limit) > 1) limit = parseInt(_limit);

      if(limit > 0) _$m.data("limit", limit);

      _$m.on("input", function(e) {
        if($(this).val().length > limit) {
          $(this).val($(this).val().substr(0, limit));
        }
      });

      return _$m;
    };

    // limitTextareaHeight: 스크롤을 이용하여 줄 제한 (textarea)
    const limitTextareaHeight = function (_$m) {
      let _maxH;
      let _isFocus = false;

      _$m.on("focusin", function (e) {
        _maxH = $(this)[0].scrollHeight;
        _isFocus = true;
        requestAnimationFrame(_render);
      });

      _$m.on("focusout", function (e) {
        _isFocus = false;
      });

      function _render() {
        _$m[0].scrollTop = 0;
        while (_maxH < _$m[0].scrollHeight) {
          let v = _$m.val().slice(0, -1);
          _$m.val(v);
        }
        if (_isFocus) requestAnimationFrame(_render);
      }
    };

    // limitTextarea: 줄 제한 (textarea)
    const limitTextarea = function (_$m, _r, _h) {
      const CLIPBOARD = "clipboard";

      _$m = utilx.check$(_$m);
      if (!utilx.exist$(_$m)) return;

      let _rows = 0, _maxRows = 0, _height, _textHeight;
      if (_r != null && !isNaN(_r)) _maxRows = parseInt(_r);
      else if (_$m.hasAttr$("rows")) _maxRows = parseInt(_$m.attr("rows"));

      // 제한 줄수가 0 이하면 제한이 없는 것으로 간주
      if (_maxRows <= 0) {
        _$m.off("keydown").off("input change paste").off("keyup");
        return;
      }

      _height = _h != null && _h > 0 ? _h : _$m.outerHeight();
      _textHeight = _$m.prop("scrollHeight");

      _$m.on("keydown", function (e) {
        $(this).data(CLIPBOARD, $(this).val());
        if (e.keyCode === 13) {
          _rows = $(this).val().split("\n").length;
          if (_rows >= _maxRows || _height < _textHeight) {
            e.preventDefault();
          }
        }
      }).on("input change paste", function (e) {
        if (_textHeight <= 0 && _height < $(this).prop("scrollHeight")) {
          _height = $(this).prop("scrollHeight");
        }
        _textHeight = $(this).prop("scrollHeight");

        if (_height < _textHeight) {
          $(this).val($(this).data(CLIPBOARD));
          e.preventDefault();
        }
      }).on("keyup", function (e) {
        if (_height < _textHeight) {
          $(this).val($(this).data(CLIPBOARD));
          return;
        }
      });
    };

    // format to second: 시간을 초로 환산
    const formatToSecond = function (_t) {
      let temp = _t.split(":").reverse();
      if (temp == null || temp.length <= 0) return 0;
      if (temp.length == 1) return parseFloat(temp[0]);

      let output = parseFloat(temp[0]);
      let n,
        j,
        i = 1;
      for (; i < temp.length; ++i) {
        n = 1;
        for (j = 0; j < i; ++j) {
          n *= 60;
        }
        output += parseFloat(temp[i]) * n;
      }

      return output;
    };

    // toArray: 인수를 array로 정리. 1차 배열만 허용
    const toArray = function (_args) {
      if (_args == null) return null;
      if (Array.isArray(_args)) return _args;

      if (typeof _args == "number" || typeof _args == "boolean")
        _args = [_args];
      else if (typeof _args == "string") {
        let t = utilx.trim(_args).replace(/\](.*?)\,(.*?)\[/g,"],[").split(/\]\,\[/);
        for(i=0;i<t.length;++i) {
          t[i] = String(utilx.trim(t[i]).replace(/\[/g, "").replace(/\]/g, "")).split(",")
        }
        _args = t;

        /*
        // 정규표현식 내에 ?<= 사용하면 안됨
        _args = utilx.trim(_args);
        _args =
          _args.charAt(0) == "["
            ? String(_args.match(/(?<=\[)(.*?)(?=\])/g)[0]).split(",")
            : _args.split(",");
        */
      }

      if (_args.length <= 0) return null; // return [];
      if (_args.length == 1 && Array.isArray(_args[0])) _args = _args[0];

      return _args;
    };

    // toArray2: ~5차배열 정리
    const toArray2 = function (_src, _option) {
      let result = [];
      let indexList = [];
      let depthList = [];
      let isOpened = null;
      let depth = -1;
      let text = "";

      /*** option ***/
      let strict = false;
      let debug = true;

      // []가 없으면 1차 배열 처리
      if (_src.indexOf("[") < 0) return utilx.toArray(_src);

      _src = _washSource(_src);

      if (debug) console.log(_src);

      // 요소들에 index를 붙여서 indexList에 저장
      for (let i = 0; i < _src.length; ++i) {
        // 첫번째 [를 찾아야 함
        if (isOpened == null) {
          switch (_src[i]) {
            case "[":
              depth = 0;
              depthList = [0];
              isOpened = true;
              text = "";
              break;
          }
        }
        // 이후 모든 처리
        else {
          switch (_src[i]) {
            case "[":
              text = _checkText(text);
              if (text != "") _parse(text);

              ++depth;
              if (depthList.length <= depth) depthList[depth] = 0;
              else ++depthList[depth];

              isOpened = true;
              text = "";

              break;

            case "]":
              text = _checkText(text);
              //if(isOpened && text == "") text = " ";
              if (text != "") _parse(text);

              depthList[depth] = -1;
              --depth;
              ++depthList[depth];

              isOpened = false;
              text = "";

              if (_src[i + 1] == ",") ++i;
              break;

            default:
              text += _src[i];
          }
        }
      }

      if (debug) console.log("[STORE]", indexList);

      // store에 있는 요소들의 index를 이용하여 배열 구성
      for (let i = 0; i < indexList.length; ++i) {
        _buildUp(indexList[i].index, indexList[i].value, result);
      }

      return result;


      /***** inner function *****/

      /*** 입력값 처리 ***/
      // _checkText: _parse 전 text 처리
      function _checkText(_s) {
        if (_s.substring(_s.length - 1) == ",") _s = _s.substring(0, _s.length - 1);
        return _s;
      }

      // _parse: text 처리
      function _parse(_s) {
        let t = _s.split(",");

        if (indexList == null) indexList = [];

        for (let i = 0; i < t.length; ++i) {
          if (depthList.length <= depth || depthList[depth] == null) depthList[depth] = 0;

          let value = __wash(t[i]);

          indexList.push({
            index: depthList.slice(0, depth + 1),
            value: value,
          });

          ++depthList[depth];
        }

        function __wash(_s) {
          if (!strict) {
            _s = _trim(_s);
            if ((_s.charAt(0) == "'" || _s.charAt(0) == '"') && (_s.charAt(_s.length - 1) == "'" || _s.charAt(_s.length - 1) == '"')) _s = _s.slice(1, _s.length - 1);
          }
          return _s;
        }
      }

      /*** 배열에 값 지정: 5차까지 가능 ***/
      function _buildUp(_i, _v, _a) {
        if (_i == null) return null;
        if (typeof _i == "number") _i = [_i];
        if (!Array.isArray(_i) || _i.length <= 0) return null;

        switch (_i.length) {
          case 1:
            __set1(_i, _v, _a);
            break;

          case 2:
            __set2(_i, _v, _a);
            break;

          case 3:
            __set3(_i, _v, _a);
            break;

          case 4:
            __set4(_i, _v, _a);
            break;

          case 5:
            __set5(_i, _v, _a);
            break;

          default:
            return null;
        }

        return _a;

        function __set1(_i, _v, _a) {
          if (_a == null) _a = [];

          _a[_i[0]] = _v;
        }

        function __set2(_i, _v, _a) {
          if (_a == null) _a = [];
          if (_a[_i[0]] == null) _a[_i[0]] = [];

          _a[_i[0]][_i[1]] = _v;
        }

        function __set3(_i, _v, _a) {
          if (_a == null) _a = [];
          if (_a[_i[0]] == null) _a[_i[0]] = [];
          if (_a[_i[0]][_i[1]] == null) _a[_i[0]][_i[1]] = [];

          _a[_i[0]][_i[1]][_i[2]] = _v;
        }

        function __set4(_i, _v, _a) {
          if (_a == null) _a = [];
          if (_a[_i[0]] == null) _a[_i[0]] = [];
          if (_a[_i[0]][_i[1]] == null) _a[_i[0]][_i[1]] = [];
          if (_a[_i[0]][_i[1]][_i[2]] == null) _a[_i[0]][_i[1]][_i[2]] = [];

          _a[_i[0]][_i[1]][_i[2]][_i[3]] = _v;
        }

        function __set5(_i, _v, _a) {
          if (_a == null) _a = [];
          if (_a[_i[0]] == null) _a[_i[0]] = [];
          if (_a[_i[0]][_i[1]] == null) _a[_i[0]][_i[1]] = [];
          if (_a[_i[0]][_i[1]][_i[2]] == null) _a[_i[0]][_i[1]][_i[2]] = [];
          if (_a[_i[0]][_i[1]][_i[2]][_i[3]] == null) _a[_i[0]][_i[1]][_i[2]][_i[3]] = [];

          _a[_i[0]][_i[1]][_i[2]][_i[3]][_i[4]] = _v;
        }
      }

      /*** utilities ***/
      // _washSource: 초기 텍스트값 처리 (trim / ], / ,[ / [ [ / ] ] 등)
      function _washSource(_s) {
        _s = _trim(_s);
        _s = _s.replace(/]+\s+,/g, "],").replace(/,+\s+[[]/g, ",[").replace(/[[]+\s+[[]/g, "[[").replace(/]+\s+]/g, "]]");
        return _s;
      }
      function _trim(_s) {
        return _s.replace(/^[\s]+/g, "").replace(/[\s]+$/g, "");
      }



      /***** TODO... ******/
      function __setDataToArray(_idx, _v, _a) {
        let j = _idx[0];
        for (let i = 1; i < _idx.length; ++i) {
          __setData(_idx[j], _v, _a[_idx[i]]);
          j = _idx[i];
        }
      }
      function __setData(_i, _v, _a) {
        _a[_i] = _v;
      }

      function __createArray(_i, _j, _a) {
        _a = new Array(_i);
        for (let i = 0; i < _a.length; ++i) {
          _a[i] = new Array(_j);
        }

        return _a;
      }
    }

    // toBoolean: 인수를 boolean으로 정리
    const toBoolean = function (_v) {
      if (typeof _v === "boolean") return _v;

      let _s = utilx.trim(_v).replace(/'"/gi, "").toLowerCase();

      switch (_s) {
        case "true":
        case "1":
          return true;

        default:
          return false;
      }
    };

    // checkValue: object형 데이터의 값이 온전한지 확인
    const checkValue = function (_v) {
      if (_v == null) return false;
      if (typeof _v === 'string') return utilx.trim(_v) != "";
      return true;
    };

    // trim: 텍스트 앞 뒤 공백 제거
    const trim = function (_v) {
      return String(_v).replace(/(^\s*)|(\s*$)/g, "");
    };

    // getNumber: 텍스트에서 숫자만 가져오기
    const getNumber = function (_v, _id) {
      if(_id == null) _id = -1;
      let t = String(_v).replace(/[^0-9]/g, ',').split(',').filter((m, i) => (m !== undefined && m !== ''));
      if(t==null) {
        return null;
      }
      else if(t.length <= _id || _id < 0) {
        return String(t.pop());
      }
      else {
        return String(t[_id]);
      }
    }

    // digit: 자릿수 맞추기
    const digit = function(_src, _length, _pad) {
      if(typeof _src == "number") _src = _src.toString(10);
      if(_length == null) _length = 2;
      if(String(_src).length >= _length) return _src;

      let pad = "";
      if(_pad == null) _pad = "0";
      for(let i=0;i<_length-_src.length;++i) pad += _pad;

      return pad + _src;
    }

    // decimal: 소숫점 정리
    const decimal = function(_n, _f) {
      if(_f == null) _f = 100;
      return Math.round(_n*_f)/_f;
    }

    // toRGB: rgba로 변환
    const toRGB = function(_color, _alpha) {
      let temp = [];
      if(_alpha == null) _alpha = 1;
      if(_color.charAt(0) == "#") _color = _color.substring(1);
      else if(!isNaN(_color) && _color < 256) _color = `0000${parseInt(_color).toString(16)}`;
      
      if(_color.length == 3) {
        temp = _color.split("");
        for(let i=0;i<temp.length;++i) {
          temp[i] = parseInt(String(temp[i]) + String(temp[i]));
        }
      }
      else {
        temp = [
          parseInt(_color.substring(0, 2), 16),
          parseInt(_color.substring(2, 4), 16),
          parseInt(_color.substring(4, 6), 16)
        ];
      }

      if(_alpha < 1) {
        temp.push(_alpha);
        return "rgba(" + temp.join(",") + ")";
      }
      else return "rgb(" + temp.join(",") + ")";
    }

    // shuffleArray: 배열 순서 섞기
    const shuffleArray = function (a) {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    // getUrlParam: 주소값에서 parameter를 object형으로 가져오기
    const getUrlParam = function () {
      let t = window.location.search.replace('?', '').split('&');
      let o = {};

      t.forEach(function (p) {
        if (p != null) {
          let m = p.split('=');
          if (m != null && m.length >= 2) {
            o[m[0]] = m[1];
          }
        }
      });

      return o;
    }

    // rebuild: object나 Array를 object로 변환해 줍니다.
    const rebuild = function (_o, _k) {
      let o = null;

      if(Array.isArray(_k)) {
        if(Array.isArray(_o)) {
          for(let i=0;i<Math.min(_o.length, _k.length);++i) {
            if(o == null) o = {};
            o[_k[i]] = _o[i];
          }
        }
        else if(typeof _o === "object") {
          for(let i=0;i<_k.length;++i) {
            if(_o[_k[i]] != null) {
              if(o == null) o = {};
              o[_k[i]] = _o[_k[i]];
            }
          }
        }
      }

      return o;
    }

    // styleToJson: style --> json
    const styleToJson = function(_o) {
      let styles = _o.split(";");
      if(styles == null || styles.length <= 0) return {};
      if(styles[styles.length-1].split(':').length < 2) styles = styles.slice(0, styles.length-1);

      let obj = "";
      let json = "{ ";
      for(let i = 0; i<styles.length; ++i) {
        let s = styles[i].split(':');
        s = [s.shift(), s.join(':')];
        let name = $.trim(s[0]);
        let val = $.trim(s[1]);
        
        /*
        if(val[1] == "$"){
          let v = val.replace("$", "").replace(/'/g, "");
          if(FrameWork.activity[v]) val = JSON.stringify(FrameWork.activity[v]);
        }
        */
        
        json += `"${name}" : ${val.replace(/'/g, "\"")}`;
        if(i<styles.length-1) json += ", ";
      }
      json += " }";

      try {
        obj = $.parseJSON(json);
      }
      catch(e) {
        console.error("잘못된 옵션 형식. 옵션값이 제대로 들어가 있는지 확인해주세요.");
      }

      return obj;
    }

    // jsonToStyle: json --> style
    const jsonToStyle = function (_o) {
      let output = "";
      if(typeof _o === "object") {
        for(let k in _o) output += ((isNaN(_o[k]) && typeof _o[k] === "string") ? `${k}:'${_o[k]}';` : `${k}:${_o[k]};`);
      }
      return output;
    }

    return {
      dtZoom: dtZoom,
      detect: detect,
      fn: fn,

      check$: check$,
      exist$: exist$,
      limitInput: limitInput,
      limitTextarea: limitTextarea,
      limitTextareaHeight: limitTextareaHeight,
      formatToSecond: formatToSecond,
      toArray: toArray,
      toArray2: toArray2,
      toBoolean: toBoolean,
      checkValue: checkValue,
      trim: trim,
      getNumber: getNumber,
      digit: digit,
      pad: digit,
      decimal: decimal,
      toRGB: toRGB,
      shuffleArray: shuffleArray,
      getUrlParam: getUrlParam,
      rebuild: rebuild,
      styleToJson: styleToJson,
      jsonToStyle: jsonToStyle,

      nodot: function (_key) { return tagx.nodot(_key); },
      dot: function (_key) { return tagx.dot(_key); },

      R: {
        // %3C=<, %3E=>, %3F=?, %23=#
        x: function(_color) {
          if(_color == null) _color = "#000000";
          _color = utilx.R.wash(_color);

          return `data:image/svg+xml,<?xml version='1.0' encoding='utf-8'?><!DOCTYPE svg PUBLIC '-//W3C//DTD SVG 1.1//EN' 'http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd'><svg version='1.1' xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' x='0px' y='0px' width='200px' height='200px' viewBox='0 0 200 200' xml:space='preserve'><rect x='71.8' y='-13.1' transform='matrix(0.7071 -0.7071 0.7071 0.7071 -41.3526 100.0216)' width='56.5' height='226.1' style='fill:${_color};'/><rect x='-13.1' y='71.8' transform='matrix(0.7071 -0.7071 0.7071 0.7071 -41.4902 99.9784)' width='226.1' height='56.5' style='fill:${_color};'/></svg>`;
        },
        closeImage: function(_color) {
          if(_color == null) _color = "#F44336";
          _color = utilx.R.wash(_color);

          return `data:image/svg+xml,<?xml version='1.0' encoding='utf-8'?><!DOCTYPE svg PUBLIC '-//W3C//DTD SVG 1.1//EN' 'http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd'><svg version='1.1' id='Ebene_1' xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' x='0px' y='0px' width='595.275px' height='595.275px' viewBox='200 215 230 470' xml:space='preserve'><circle style='fill:${_color};' cx='299.76' cy='439.067' r='218.516'/><g><rect x='267.162' y='307.978' transform='matrix(0.7071 -0.7071 0.7071 0.7071 -222.6202 340.6915)' style='fill:white;' width='65.545' height='262.18'/><rect x='266.988' y='308.153' transform='matrix(0.7071 0.7071 -0.7071 0.7071 398.3889 -83.3116)' style='fill:white;' width='65.544' height='262.179'/></g></svg>`;
        },
        rotateImage: function(_color) {
          if(_color == null) _color = "#FF8D85";
          _color = utilx.R.wash(_color);

          return `data:image/svg+xml,<?xml version='1.0' encoding='utf-8'?><!DOCTYPE svg PUBLIC '-//W3C//DTD SVG 1.1//EN' 'http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd'><svg version='1.1' xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' x='0px' y='0px' width='600px' height='600px' viewBox='0 0 600 600' xml:space='preserve'><circle style='fill:${_color};' cx='300' cy='300' r='300'/><g><path d='M300,444c-79.4,0-144-64.6-144-144s64.6-144,144-144s144,64.6,144,144h-48c0-52.93-43.07-96-96-96 s-96,43.07-96,96s43.07,96,96,96c33.81,0,64.51-17.28,82.1-46.21l41.01,24.94c-12.61,20.74-30.4,38.1-51.44,50.19 C349.96,437.4,325.17,444,300,444z' style='fill:white;'/><polygon points='475.51,230.31 432.85,347.99 341.21,262.73' style='fill:white;'/></g></svg>`;
        },
        moveImage: function(_color) {
          if(_color == null) _color = "#FF8D85";
          _color = utilx.R.wash(_color);

          return `data:image/svg+xml,<?xml version='1.0' encoding='utf-8'?><!DOCTYPE svg PUBLIC '-//W3C//DTD SVG 1.1//EN' 'http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd'><svg version='1.1' xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' x='0px' y='0px' width='600px' height='600px' viewBox='0 0 600 600' xml:space='preserve'><circle style='fill:${_color};' cx='300' cy='300' r='300'/><g><polygon points='327.57,185.5 369.08,185.5 300,81.11 230.92,185.5 273.17,185.5 273.17,414.5 230.92,414.5 300,518.89 369.08,414.5 327.57,414.5' style='fill:white;'/><polygon points='414.5,327.57 414.5,369.08 518.89,300 414.5,230.92 414.5,273.17 185.5,273.17 185.5,230.92 81.11,300 185.5,369.08 185.5,327.57' style='fill:white;'/></g></svg>`;
        },
        xImage: function(_color) {
          if(_color == null) _color = "#FF8D85";
          _color = utilx.R.wash(_color);

          return `data:image/svg+xml,<?xml version='1.0' encoding='utf-8'?><!DOCTYPE svg PUBLIC '-//W3C//DTD SVG 1.1//EN' 'http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd'><svg version='1.1' xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' x='0px' y='0px' width='600px' height='600px' viewBox='0 0 600 600' xml:space='preserve'><circle style='fill:${_color};' cx='300' cy='300' r='300'/><g><polygon points='414.5,327.57 414.5,369.08 518.89,300 414.5,230.92 414.5,273.17 185.5,273.17 185.5,230.92 81.11,300 185.5,369.08 185.5,327.57' style='fill:white;'/></g></svg>`;
        },
        yImage: function(_color) {
          if(_color == null) _color = "#FF8D85";
          _color = utilx.R.wash(_color);

          return `data:image/svg+xml,<?xml version='1.0' encoding='utf-8'?><!DOCTYPE svg PUBLIC '-//W3C//DTD SVG 1.1//EN' 'http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd'><svg version='1.1' xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' x='0px' y='0px' width='600px' height='600px' viewBox='0 0 600 600' xml:space='preserve'><circle style='fill:${_color};' cx='300' cy='300' r='300'/><g><polygon points='327.57,185.5 369.08,185.5 300,81.11 230.92,185.5 273.17,185.5 273.17,414.5 230.92,414.5 300,518.89 369.08,414.5 327.57,414.5' style='fill:white;'/></g></svg>`;
        },
        dummy: function() {
          return "data:image/svg+xml,<?xml version='1.0' encoding='utf-8'?><!DOCTYPE svg PUBLIC '-//W3C//DTD SVG 1.1//EN' 'http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd'><svg version='1.1' xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' x='0px' y='0px' width='100px' height='100px' viewBox='0 0 100 100' xml:space='preserve'></svg>";
        },

        wash: function(_color) {
          _color = utilx.trim(_color);
          return utilx.toRGB(_color);
          //return String(_color).charAt(0) == "#" ? `%23${_color.substring(1)}` : _color;
        }
      }

    }
  })();

  // Debug
  var Debug = {
    active: true,
    log: function (...args) {
      if (Debug.active) Debug._trace(args);
    },
    test: function (...args) {
      if (Debug.active) Debug._trace(args, "color: yellow; background-color: blue;");
    },
    warning: function (...args) {
      if (Debug.active) Debug._trace([Debug._header("WARNING")].concat(args), "color: red");
    },
    error: function (...args) {
      Debug._trace([Debug._header("ERROR")].concat(args), "color: red; background-color: yellow;");
    },
    _trace: function (_a, _style) {
      let temp = [];

      _a.forEach(function (_m) {
        if (
          typeof _m == "string" ||
          typeof _m == "number" ||
          typeof _m == "boolean"
        ) {
          temp.push(String(_m));
        } else if (typeof _m == "undefined") {
          temp.push("undefined");
        } else {
          if (temp.length > 0) {
            console.log(temp.join(" "));
            temp = [];
          }
          console.log(_m);
        }
      });

      if (temp.length > 0) {
        _style != null ? console.log(`%c${temp.join(" ")}`, _style) : console.log(temp.join(" "));
      }
    },
    _header: function (_name) {
      return `[${_name}]`;
    },
  };

  // FrameWorkPlus: FrameWork 확장 (2023.03.21)
  var FrameWorkPlus = FrameWorkPlus || {
    moduleList: [],
    createList: [],
    destroyList: [],
    add: function (_key, _create, _destroy, _option) {
      if (FrameWorkPlus.moduleList == null) FrameWorkPlus.moduleList = [];
      if (FrameWorkPlus.moduleList.length > 0) {
        for (let i in FrameWorkPlus.moduleList) {
          if (
            FrameWorkPlus.moduleList[i] != null &&
            FrameWorkPlus.moduleList[i].selector == _key
          )
            return false;
        }
      }

      let m = { selector: _key };
      let fn;

      // create
      if (_create != null) {
        if (FrameWorkPlus.createList == null) FrameWorkPlus.createList = [];
        m.createID = FrameWorkPlus.createList.length;

        if(typeof _create === "function") {
          FrameWorkPlus.createList.push(_create);
        }
        else if(typeof _create === "string") {
          fn = _create;
          FrameWorkPlus.createList.push(function () {
            $(FrameWork.wrapElement + " *[" + _key + "]").each(function (i) { $(this)[fn](styleToJson($(this), $(this).attr(_key))); });
          });
        }
      }

      // destroy
      if (FrameWorkPlus.destroyList == null) FrameWorkPlus.destroyList = [];
      m.destroyID = FrameWorkPlus.destroyList.length;

      if (_destroy != null) {
        FrameWorkPlus.destroyList.push(_destroy);
      }
      else if(fn != null) {
        FrameWorkPlus.destroyList.push(function () {
          $(FrameWork.wrapElement + " *[" + _key + "]").each(function (i) { $(this)[fn]("destroy"); });
        });
      }
      
      // option ($().extend)
      if (_option != null) {
        for (let i in _option) m[i] = _option[i];
      }
      else if(fn != null) {
        m.initUI = function (_$m) { _$m[fn](styleToJson(_$m, _$m.attr(_key))); }
      }

      FrameWorkPlus.moduleList.push(m);

      return true;
    },
    create: function () {
      if (FrameWorkPlus.createList != null && FrameWorkPlus.createList.length > 0) {
        for (let i in FrameWorkPlus.createList) {
          if (
            FrameWorkPlus.createList[i] != null &&
            typeof FrameWorkPlus.createList[i] == "function"
          ) {
            FrameWorkPlus.createList[i]();
          }
        }
      }
    },
    destroy: function() {
      if (FrameWorkPlus.destroyList != null && FrameWorkPlus.destroyList.length > 0) {
        for (let i in FrameWorkPlus.destroyList) {
          if (
            FrameWorkPlus.destroyList[i] != null &&
            typeof FrameWorkPlus.destroyList[i] == "function"
          ) {
            FrameWorkPlus.destroyList[i]();
          }
        }
      }

      //FrameWorkPlus.moduleList = [];
      //FrameWorkPlus.createList = [];
      //FrameWorkPlus.destroyList = [];
    }
  }

  window.tagx = tagx;
  window.utilx = utilx;
  window.Debug = Debug;
  window.FrameWorkPlus = FrameWorkPlus;
  
  $(window).on("framework-before-start", function() {
    FrameWorkPlus.create();
  });

  $(window).on("framework-destroy", function() {
    FrameWorkPlus.destroy();
  });

})(jQuery);


/*************************************/
/***** $ expand **********************/
/*************************************/

!(function () {
  const ACTIVE = 'active';
  const PRESERVED = 'preserved';
  const USED = 'used';

  // hasAttr$: 해당 attribute를 가지고 있는지 여부
  $.fn.hasAttr$ = function (_key) {
    let a = this.attr(_key);
    return typeof a !== "undefined";
    /*
    if (_hasValue == null) _hasValue = true;
    return _hasValue ? typeof a !== "undefined" : a != null;
    */
  };

  // getAttr$: 해당 attribute의 값이나 정해진 형식의 option 값 반환
  $.fn.getAttr$ = function (_attr, _key) {
    if (_attr == null) return null;
    if (this.hasAttr$(_attr)) {
      if (_key == null) return this.attr(_attr);
      let options = __styleToJson(this[0], this.attr(_attr));
      if (options != null && options[_key] != null) return options[_key];
      else return null;
    }
    else {
      return null;
    }

    function __styleToJson(el, style) {
      var styles = style.split(";");
      if (styles[styles.length - 1].split(":").length < 2)
        styles = styles.slice(0, styles.length - 1);
      if (styles.length == 0) {
        return {};
      }
      var json = "{ ";
      for (var i = 0; i < styles.length; i++) {
        var s = styles[i].split(":");
        s = [s.shift(), s.join(":")];
        var name = $.trim(s[0]);
        var val = $.trim(s[1]);

        if (i < styles.length - 1) {
          json += '"' + name + '" : ' + val.replace(/'/g, '"') + ", ";
        } else {
          json += '"' + name + '" : ' + val.replace(/'/g, '"') + " }";
        }
      }
      try {
        var obj = $.parseJSON(json);
      } catch (e) {
        console.error(
          "잘못된 옵션 형식. 옵션값이 제대로 들어가 있는지 확인해주세요.",
          el
        );
      }
      return obj;
    }
  };

  // getTarget$: data-target을 $()로 반환
  $.fn.getTarget$ = function (_attr) {
    if (_attr == null) _attr = "data-target";
    return $(utilx.dot(this.attr(_attr)));
  };

  // hasToggle$: data-button 중 toggle=true인지 여부
  $.fn.hasToggle$ = function (_attr, _key) {
    if (_attr == null) _attr = "data-button";
    if (_key == null) _key = "toggle";

    return utilx.toBoolean(this.getAttr$(_attr, _key));
  };

  // .active 제어
  $.fn.isActive$ = function () {
    return this.hasClass(ACTIVE);
  };
  $.fn.addActive$ = function () {
    if (!this.hasClass(ACTIVE)) this.addClass(ACTIVE);
    return this;
  };
  $.fn.removeActive$ = function () {
    if (this.hasClass(ACTIVE)) this.removeClass(ACTIVE);
    return this;
  };
  $.fn.setActive$ = function (_b) {
    _b ? this.addClass(ACTIVE) : this.removeClass(ACTIVE);
    return this;
  };
  $.fn.toggleActive$ = function () {
    if (this.hasClass(ACTIVE)) this.removeClass(ACTIVE);
    else this.addClass(ACTIVE);
    return this;
  };

  // .used 추가
  $.fn.addUsed$ = function () {
    this.addClass(USED);
    return this;
  };

  // .preserved 제어
  $.fn.addPreserved$ = function () {
    this.addClass(PRESERVED);
  };
  $.fn.removePreserved$ = function () {
    this.removeClass(PRESERVED);
  };
  $.fn.isPreserved$ = function () {
    return this.hasClass(PRESERVED);
  };
})();