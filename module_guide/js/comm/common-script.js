(function ($) {
  'use strict';

  FrameWork.rootPath = './book_' + Ui.bookcode + "/";
  FrameWork.threeViewerPath = "./three_viewer";

  var wrap = FrameWork.wrapElement;
  var pageCode = Ui.now.std_code[0] + "_" + Ui.now.std_code[1];

  var html = '<div id="common-ok-audio" class="audio-control" data-audio-control="src: \'./comm/media/feed_ok.mp3\'"></div>\
  <div id="common-no-audio" class="audio-control" data-audio-control="src: \'./comm/media/feed_no.mp3\'"></div>';

  var smileTabs = null;

  // svg 좌표를 json으로 변환
  FrameWork.pointsToJson = function (svg, target) {
    var viewBox = svg.attr("viewBox").split(" ");
    var scaleX = 1 / (parseInt(viewBox[2]) / svg.width());
    var scaleY = 1 / (parseInt(viewBox[3]) / svg.height());
    var points = $.trim(target.attr("points")).split(" ");
    var json = [];
    for (var i = 0; i < points.length; i++) {
      var p = points[i].split(",");
      json.push({ x: parseFloat(p[0]) * scaleX, y: parseFloat(p[1]) * scaleY });
    }
    return json;
  }


  // 평가 스마일 추가
  FrameWork.addSmile = function (container, tabs) {

    var appendHtml = '<div id="smile1" class="sequence" data-sequence="source: \'comm/sequence/smile_good\';name: \'피드백애니_기쁨\';totalFrames: 12;fps: 10;loop: true;fileName: \'png\';padNum:4"></div>\
                          <div id="smile2" class="sequence" data-sequence="source: \'comm/sequence/smile_normal\';name: \'피드백애니_노멀\';totalFrames: 8;fps: 10;loop: true;fileName: \'png\';padNum:4"></div>\
                          <div id="smile3" class="sequence" data-sequence="source: \'comm/sequence/smile_bad\';name: \'피드백애니_슬픔\';totalFrames: 8;fps: 10;loop: true;fileName: \'png\';padNum:4"></div>\
                          <div id="smile-audio1" class="audio-control" data-audio-control="src: \'comm/media/sm_good.mp3\';"></div>\
                          <div id="smile-audio2" class="audio-control" data-audio-control="src: \'comm/media/sm_nomal.mp3\';"></div>\
                          <div id="smile-audio3" class="audio-control" data-audio-control="src: \'comm/media/sm_fail.mp3\';"></div>';

    container.append(appendHtml);
    smileTabs = tabs;
    smileTabs.on("change", function (e, data) {
      $("#smile1, #smile2, #smile3").sequence("stop");
      if (data.idx > 0) {
        $("#smile" + data.idx).addClass("show").sequence("play");
        $("#smile-audio" + data.idx).audioControl("play");
      }
    });

    $("#smile-audio1, #smile-audio2, #smile-audio3").on("finish", function (e) {
      $("#smile1, #smile2, #smile3").sequence("stop").removeClass("show");
    });
  }


  // 탭이나 슬라이드에서 1번외에 다른 번호가 먼저 보여야 하는지 체크
  // 1뎁스 .sub-page1,  2뎁스 .sub-page2
  function checkSubpages() {
    var timer;
    var stdCode1 = Ui.now.std_code[2];
    var stdCode2 = Ui.now.std_code[3];
    if (stdCode1) {
      var page1 = $(".sub-page1");
      if (page1.data("tabmenu")) {
        page1.tabmenu("changeTab", stdCode1);
      }
      if (page1.data("swiper")) {
        var swiper = page1.data("swiper");
        swiper.slideTo(stdCode1 - 1)/* .on("slideChange", function ( e ) {
                    console.log("page1 변경 : " +swiper.activeIndex);
                }) */;
      }
    }
    if (stdCode2) {
      var page1 = $(".sub-page1");
      var container;
      if (page1.data("tabmenu")) {
        container = $(page1.find("*[data-button]").eq(stdCode1 - 1).data("button").getOption("displayTarget"));
      } else if (page1.data("swiper")) {
        container = page1;
      }
      var page2 = container.find(".sub-page2");
      if (page2.data("tabmenu")) {
        page2.tabmenu("changeTab", stdCode2);
      }
      if (page2.data("swiper")) {
        var swiper = page2.data("swiper");
        swiper.slideTo(stdCode2 - 1);
      }
    }

    var page1 = $(".sub-page1");
    if (page1.data("tabmenu")) {
      page1.on("change", function (e, data) {
        saveTools();
        Ui.now.std_code[2] = data.idx;
        var sub = $(page1.find("*[data-button]").eq(data.idx - 1).data("button").getOption("displayTarget")).find(".sub-page2");
        if (sub.length > 0) {
          if (sub.data("swiper")) {
            Ui.now.std_code[3] = sub.data("swiper").activeIndex + 1;
          }
        } else {
          Ui.now.std_code[3] = 1;
        }
        startTools(100);
      });
    }
    if (page1.data("swiper")) {
      var swiper = page1.data("swiper");
      swiper.on("slideChange", function (e) {
        saveTools();
        Ui.now.std_code[2] = swiper.activeIndex + 1;
        startTools(700);
      });
    }

    $(".sub-page2").each(function (i) {
      if ($(this).data("tabmenu")) {
        $(this).on("change", function (e, data) {
          saveTools();
          Ui.now.std_code[3] = data.idx;
          startTools(100);
        });
      }
      if ($(this).data("swiper")) {
        var swiper = $(this).data("swiper");
        swiper.on("slideChange", function (e) {
          saveTools();
          Ui.now.std_code[3] = swiper.activeIndex + 1;
          startTools(700);
        });
      }
    });

    function saveTools() {
      Tools.Pen.resetCanvas("set");
      $("#icons_std").hide();
    }

    function startTools(speed) {
      if (Tools.Pen.canvas_id == "draw_std") {
        Tools.Pen.resetCanvas();
      }
      clearTimeout(timer)
      timer = setTimeout(function () {
        if (Tools.Pen.canvas_id == "draw_std") {
          Tools.Pen.resetCanvas("get");
          if (Tools.now == "tool_pen") {
            Tools.Pen.startDraw();
          }
        }
        Tools.Addtool.reset("std");
        $("#icons_std").show();
      }, speed);
    }

  }

  /*토글 이미지 전체화면*/
  function setImgFullEvent() {
    $(".img-full").css({ "cursor": "zoom-in" }).on("click", function () {
      var img = $(this).find("img").clone();

      $("#page_std").append('<div class="img-full-layer fullscreen"></div>');
      //$(".con_contents").append('<div class="img-full-layer fullscreen"></div>');
      $(".img-full-layer").append(img);
      $("#toolbar").addClass("fullscreen");
      $(".img-full-layer").css({ "cursor": "zoom-out" }).on("click", function () {
        $(this).remove();
        $("#toolbar").removeClass("fullscreen");
      });
    });
  }


  /* textarea 라인수 고정 */
  function setTextareaRow() {
    $("textarea.pixed-line").each(function () {
      var tar = $(this);
      var maxHeight;
      var focus = false;
      tar.on("focusin", function (e) {
        maxHeight = tar[0].scrollHeight;
        focus = true;
        requestAnimationFrame(render);
      });
      tar.on("focusout", function (e) {
        focus = false;
      });
      function render() {
        tar[0].scrollTop = 0;
        while (maxHeight < tar[0].scrollHeight) {
          var value = tar.val().slice(0, -1);
          tar.val(value);
        }
        if (focus) requestAnimationFrame(render);
      }
    });
  }

  function solveEvent() {
    const $root = $(".con_contents");
    
    $(".btnSolve").on(click, function (e) {
      var $target = $(this).attr("data-target") != null ? $root.find($(this).attr("data-target")) : $(this).next(".popSolve");
      $target.find(".solveBox").removeAttr("style");
      $target.fadeIn();
      $(this).closest(".swiper").find('.swiperBtn').addClass('disabled');
      $(".con_contents div.solveBox header").off(Ebk.Swipe.eventStr[0]).on(Ebk.Swipe.eventStr[0], function () { PopMove.start(this); });
    });
    $(".popClose").on(click, function (e) {
      var $pop = $(this).parents(".popSolve");
      $pop.fadeOut();
      $(this).parents(".swiper").find('.swiperBtn').removeClass('disabled');
    });
    $(".btn-ex").on(click, function (e) {
      var $target = $(this).attr("data-target") != null ? $root.find($(this).attr("data-target")) : $(this).next(".popEx");
      $target.find(".popExBox").removeAttr("style");
      $(this).closest(".swiper").find('.swiperBtn').addClass('disabled');
      //팝업이 아닌경우 예외처리
      if ($(this).hasClass("type2")) $(this).closest(".swiper").find('.swiperBtn').removeClass('disabled');
      //if(!$(this).hasClass("active")) $(this).parents(".swiper").find('.swiperBtn').removeClass('disabled');

      $(".con_contents div.popExBox header").off(Ebk.Swipe.eventStr[0]).on(Ebk.Swipe.eventStr[0], function () { PopMove.start(this); });
    });
    $(".btnManner").on(click, function (e) {
      $(".con_contents div.popMannerBox header").off(Ebk.Swipe.eventStr[0]).on(Ebk.Swipe.eventStr[0], function () { PopMove.start(this); });
    });
    $(".btn-play-role").on(click, function (e) {
      $(".con_contents div.popRoleBox header").off(Ebk.Swipe.eventStr[0]).on(Ebk.Swipe.eventStr[0], function () { PopMove.start(this); });
    });
    $(".popSolve").on(click, function (e) {//풀이팝업 바탕클릭 닫기            
      $(this).fadeOut();
      $(this).parents(".swiper").find('.swiperBtn').removeClass('disabled');
    });
    $(".solveContent, .solveBox, .popExContent, .popExBox, .popMannerBox, .popMannerTxt, .popRoleBox, .popRoleBox .scrollbar").on(click, function (e) {//버블링 방지
      e.preventDefault();
      e.stopPropagation();
    });
    $(".popEx, .popRole, .popManner").on(click, function (e) {//예시팝업,활동팝업,놀이예절 바탕클릭 닫기
      $(this).removeClass("show").hide();
      $(this).parents(".swiper").find('.swiperBtn').removeClass('disabled');
    });
    //풀이팝업 드래그
    var PopMove = {
      box: null,
      icon: null,
      btn: null,
      is_ing: false,

      originPosition: [],
      startPosition: [],

      start: function (btn) {
        this.icon = btn.parentNode;
        //this.icon = btn;					
        //console.log("this.icon",this.icon);							
        this.box = this.icon.parentNode;
        this.is_ing = true;
        this.originPosition = [parseInt($(PopMove.icon).css("left")), parseInt($(PopMove.icon).css("top"))];
        //console.log(this.originPosition);
        $(this.box).off(Ebk.Swipe.eventStr[1]).on(Ebk.Swipe.eventStr[1], PopMove.ing);
        $(this.box).off(Ebk.Swipe.eventStr[2]).on(Ebk.Swipe.eventStr[2], PopMove.end);

        //onsole.log("아이콘 드래그 시작");
      },
      ing: function (e) {
        if (Ui.isMobile && e.length != 1) e.preventDefault();
        var Move = PopMove;
        if (!Move.is_ing) return;
        //var mouse = document.all ? event : e;
        var mouse = "";
        if (Ui.isMobile) {
          mouse = e.touches[0];
        } else {
          mouse = e;
        }
        if (!Move.startPosition.length) {
          Move.startPosition = [mouse.clientX, mouse.clientY];
          //console.log(Move.startPosition);
        }
        var pageX = e.pageX;
        var pageY = e.pageY;
        if (e.originalEvent.changedTouches) {
          pageX = e.originalEvent.changedTouches[0].clientX;
          pageY = e.originalEvent.changedTouches[0].clientY;
        }
        var gapX = (pageX - Move.startPosition[0]) * window.scale;
        var gapY = (pageY - Move.startPosition[1]) * window.scale;
        var icon_left = (Move.originPosition[0] + gapX);
        var icon_top = (Move.originPosition[1] + gapY);
        if (Ui.isMobile) {
          if (!$(PopMove.box).hitTestPoint({ "x": pageX, "y": pageY })) {
            PopMove.end();
            return false;
          }
        } else {
          $(PopMove.box).on("mouseleave", function () {
            PopMove.end();
            return false;
          });
        }
        $(PopMove.icon).css({ "left": icon_left + "px", "top": icon_top + "px" });

      },
      end: function (e) {
        PopMove.is_ing = false;
        var originPosition = PopMove.originPosition;
        $(PopMove.box).off(Ebk.Swipe.eventStr[1]);
        $(PopMove.box).off(Ebk.Swipe.eventStr[2]);
        PopMove.startPosition = [];
        PopMove.originPosition = [];
        console.log("창 이동 끝");
      }
    }
    
  }


  /* ime 제어 */
  function setInput() {
    const input = "change keydown keyup paste input";

    $("textarea", ".con_body").each($.proxy(_setInput, this));
    $("input[type=text]", ".con_body").each($.proxy(_setInput, this));

    function _setInput(_idx, _m) {
      if($(this).hasAttr$("data-input")) {
        const type = utilx.trim($(this).attr("data-input").toLowerCase());
        if(type.indexOf(":") >= 0) {
          const data = styleToJson($(this), $(this).attr("data-input"));
          if(data.type != null) {
            // 한글
            if(data.type.indexOf("ko") == 0) {
              _setKorean($(this));
            }
            // 숫자
            else if(data.type.indexOf("n") == 0) {
              _setNumeric($(this));
            }
          }
        }
        // 한글
        else if(type.indexOf("ko") == 0) {
          _setKorean($(this));
        }
        // 숫자
        else if(type.indexOf("n") == 0) {
          _setNumeric($(this));
        }
      }
    }

    // inner method
    function _setNumeric(_$m) {
      if(utilx.exist$(_$m)) {
        _$m.on("focus", function(e) {
          // mobile
          $(this).attr("inputmode", "decimal");
        });
        _$m.on(input, function(e) {
          $(this).val($(this).val().replace(/[^0-9. \+\-\*\/\%\=\<\>\(\)\{\}\[\]]/g, '').replace(/(\..*)\./g, '$1'));
        });
      }
    }

    function _setKorean(_$m) {
      const state = "active";

      if(utilx.exist$(_$m)) {
        _$m.css({
          "-webkit-ime-mode": state,
          "-moz-ime-mode": state,
          "-ms-ime-mode": state,
          "ime-mode": state
        });

        _$m.on("focus", function(e) {
          $(this).data("catch", false);
          // mobile
          $(this).attr("inputmode", "korean");
          $(this).css("ime-mode", "active");
        });

        /*
        _$m.on("keydown", function(e) {
          if(!$(this).data("catch")) {
            const except = [8, 13, 16, 17, 18, 21, 25, 32, 37, 38, 39, 40, 46];
            let code = e.which || e.keyCode;

            if(except.indexOf(code) < 0) {
              $(this).data("catch", true);
            }

            if(
              (code >= 48 && code <= 57) ||
              (code >= 65 && code <= 122)
            ) {
              // 입력한 글자를 막으려면 아래 두 줄 활성화
              e.preventDefault();
              _requestKorean();
            }
          }
        });
        */
      }
    }

    // 첫 문자가 영문일 때 이벤트 발생
    function _requestKorean() {
      $("#p_std").trigger("ime");
    }
  }

  function removeInput() {
    $("textarea", ".con_body").each($.proxy(_removeInput, this));
    $("input[type=text]", ".con_body").each($.proxy(_removeInput, this));

    function _removeInput() {
      if($(this).hasAttr$("data-input")) {
        $(this).off("focus");
        $(this).off("keydown");
      }
    }
  }

  $("#p_std").on("ime", ()=>{
    console.log("한글을 사랑하자.");
  });


  // 프레임 워크 before start
  $(window).on("framework-before-start", function () {
    pageCode = Ui.now.std_code[0] + "_" + Ui.now.std_code[1];
    $("#icons_std").show();
    $(".con_body").attr("id", pageCode).addClass('content-wrap');
    
    $(wrap).append(html);
    $(".popSolve").find(".solveBox").each(function () {/*드래그 기능 관련 header 추가 */
      $(this).prepend("<header></header>");
    });
    $(".popEx").find(".popExBox").each(function () {/*드래그 기능 관련 header 추가 */
      $(this).prepend("<header></header>");
    });
    $(".popManner").find(".popMannerBox").each(function () {/*드래그 기능 관련 header 추가 */
      $(this).prepend("<header></header>");
    });
    $(".popRole").find(".popRoleBox").each(function () {/*드래그 기능 관련 header 추가 */
      $(this).prepend("<header></header>");
    });
  });

  // 프레임 워크 start
  $(window).on("framework-start", function () {
    checkSubpages();
    setImgFullEvent();
    setTextareaRow();
    setInput();

    $(".con_contents > .tabmenu").each(function () {
      $(this).on("change", function (e) {
        $(".video-control").videoControl("stop").find(".poster").show();
        $(".audio-control").audioControl("stop");
        (p5Util && p5Util.isP5play($(".sequence"))) ? $(".sequence").p5play("stop") : $(".sequence").sequence("stop");
        $(".spk").show();
        $(".spk").removeClass("active");
        $(".txtBox").removeClass("on");
      });
    });
    $(".sub-page1.swiper, .sub-page2.swiper").each(function () {
      $(this).data("swiper").on("slideChange", function (e) {
        $(".video-control").videoControl("stop").find(".poster").show();
        $(".audio-control").audioControl("stop");
        (p5Util && p5Util.isP5play($(".sequence"))) ? $(".sequence").p5play("stop") : $(".sequence").sequence("stop");
        //초기화
        TweenLite.killTweensOf($(".sub-page1.swiper .moveBox, .sub-page2.swiper .moveBox"));
        TweenLite.set($(".sub-page1.swiper .moveBox, .sub-page2.swiper .moveBox"), { clearProps: 'all' });
        $(".sub-page1.swiper .btnAct, .sub-page2.swiper .btnAct").removeClass("on").removeClass("reset");
      });
    });

    $('.button').on("click", function () {
      $(".video-control").each(function () {
        if ($(this).data("video-control").getOption("player")) {
          $(this).videoControl("stop").find(".poster").show();
        }
      });
    });

    // 모든 드래그, 선긋기 ui 성공, 종료시
    $(wrap + " *[data-draggable], " + wrap + " *[data-drawline], " + wrap + " *[data-quiz-choice]").on("success finish", function () {
      $("#common-ok-audio").audioControl("stop");
      $("#common-ok-audio").audioControl("play");
    });

    // 모든 드래그, 선긋기 ui 실패시
    $(wrap + " *[data-draggable], " + wrap + " *[data-drawline], " + wrap + " *[data-quiz-choice]").on("failed", function () {
      $("#common-no-audio").audioControl("stop");
      $("#common-no-audio").audioControl("play");
    });

    // 버튼 터치 사운드
    $('*[data-button], .button').on(touchstart, function () {
      $("#main-click-audio").audioControl("play");
    });

    $('*[data-draggable], *[data-drawline]').on("start end", function () {
      $("#main-click-audio").audioControl("play");
    });
    $(document).on(touchstart, function (e) {
      if ($(e.target).is(".swiper-button-next, .swiper-button-prev, .swiper-pagination-bullet")) {
        $("#main-click-audio").audioControl("play");
      }
    });
    //이북페이지 이동
    $(".btn-view-again, .btn-view-again2").on("click", function () {
      var page = $(this).find("span").text().replace(/[a-z|ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/gi, "");
      Ui.oldScene = "std";
      Ui.switchScene("ebook", { "pno": page });
    });

    //textarea pageup  오류 패치
    $(document).on("keydown", function (e) {
      switch (e.which) {
        case 33:
        case 34: {
          if ($("#page_std textarea").is(":focus")) {
            e.preventDefault();
            e.stopPropagation();
            return false;
          }
          break;
        }
      }
    });

    solveEvent();
  });

  // 프레임 워크 destroy
  $(window).on("framework-destroy", function () {
    removeInput();

    $('.button, *[data-button], .button').off("click " + touchstart);
    $(document).on(touchstart);
    $(".sub-page1 .swiper, .sub-page2 .swiper").each(function () {
      $(this).data("swiper").off("slideChange");
    });
    $(".img-full, .img-full-layer").off("click");
    $(wrap + " *[data-draggable], " + wrap + " *[data-drawline], " + wrap + " *[data-quiz-choice]").off("success finish failed");
    $("#smile-audio1, #smile-audio2, #smile-audio3").off("finish");
    $(".zoom-nav .minus-btn, .zoom-nav .plus-btn, .zoom-nav .original-btn").off(click);
    $(".zoomable").off("change");
    $(".zoom-slider").off("change");
    $('*[data-draggable]').off("start end");
    if (smileTabs) smileTabs.off("change");
    $(document).off("keydown");
  });

})(jQuery);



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
        for(let k in _o) output += ((isNaN(_o[k]) && typeof _o[k] === "String") ? `${k}:'${_o[k]}';` : `${k}:${_o[k]};`);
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


// p5Play --> common-ui.js로 이전 (2023.04.21)

/**
 *  RulerBoard
 */
(function ($) {
  const _root_C = {
    root: "#page_std > section .con_body",
    
    protractor: ".protractor",
    ruler: ".ruler",
    triangle: ".triangleruler",

    id: function(_c) {
      return "#"+_c;
    },
    x: function(_key) {
      if (typeof _key !== "string") return _key;
      _key = String(_key).replace(/(^\s*)|(\s*$)/g, "");
      return (String(_key).charAt(0) == "." || String(_key).charAt(0) == "#") ? _key.substring(1) : _key;
    }
  }

  const _root_A = {
    lock: "lock"
  }

  const _root_M = {
    point: function (_x, _y) {
      return { x: _x, y: _y };
    },
    getAngle: function (_p0, _p1) {
      return Math.atan2(_p1.y - _p0.y, _p1.x - _p0.x) * 180 / Math.PI;
    },
    getArc: function(_cx, _cy, _r, _a) {
      let radian = (_a - 90) * Math.PI / 180;
      return { x: _cx + (_r * Math.cos(radian)), y: _cy + (_r * Math.sin(radian)) };
    },
    getPointByAngle: function (_a, _d, _p0) {
      let _r = _a * (Math.PI / 180);
      return {x: _p0.x + Math.sin(_r) * _d, y: _p0.y - Math.cos(_r) * _d};
    },
    getDistance: function (_p0, _p1) {
      return Math.sqrt((_p1.x - _p0.x) * (_p1.x - _p0.x) + (_p1.y - _p0.y) * (_p1.y - _p0.y));
    },
    decimal: function(_n,_f) {
      if(_f == null) _f = 100;
      return Math.round(_n*_f)/_f;
    },
    toRGB: function(_color, _alpha) {
      let temp = [];
      if(_alpha == null) _alpha = 1;
      if(_color.charAt(0) == "#") _color = _color.substring(1);
      else if(!isNaN(_color) && _color < 256) _color = "0000" + parseInt(_color).toString(16);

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

      temp.push(_alpha);

      return "rgba(" + temp.join(",") + ")";
    },
    isColor: function(_v) {
      if(_v == null) return false;
      _v = __trim(_v);
      return _v.indexOf("#") == 0 || _v.toLowerCase().indexOf("rgb") == 0;

      function __trim(_v) {
        return String(_v).replace(/(^\s*)|(\s*$)/g, "");
      };
    },
    zoom: function () {
      return window.scale;
    },
    getPath: function (_src) {
      return Ui.bookURL + _src;
    },
    css: function (_selector) {
      const selector = _selector;
      return {
        _: function(_s, _o) {
          let code = "";
    
          if(_s == null) {
            code += selector;
          }
          else if(Array.isArray(_s)) {
            for(let i=0; i<_s.length; ++i) {
              _s[i] = selector + " " + _s[i];
            }
            code += _s.join(",");
          }
          else code += selector + " " + _s;
    
          code += " { ";
          for(let v in _o) {
            code += v + ": ";
            code += (__nopx_(v) || isNaN(_o[v])) ? _o[v] : Math.round(_o[v]) + "px";
            code += "; ";
          }
          code += "}\n";
    
          return code;
  
          function __nopx_(_k) {
            return [
              "z-index"
            ].indexOf(_k) >= 0;
          }
        },
        join: function(_a) {
          return Array.isArray(_a)? _a.join(" ") : _a;
        }
      }
    },
    isMobile: function() {
      return 'ontouchstart' in window;
    }
  }

  const _root_E = (function() {
    let isMobile = 'ontouchstart' in window;
    let click = isMobile ? "touchend" : "click";
    let touchstart = isMobile ? "touchstart" : "mousedown";
    let touchmove = isMobile ? "touchmove" : "mousemove";
    let touchend = isMobile ? "touchend" : "mouseup";

    return {
      click: click,
      touchstart: touchstart,
      touchmove: touchmove,
      touchend: touchend,
      mouseleave: "mouseleave",

      keydown: "keydown",
      keypress: "keypress",
      keyup: "keyup",
      change: "change",

      select: "select",
      color: "color"
    }
  })();

  var Protractor2, Compass, Palette;

  var RulerBoard = RulerBoard || (function () {
    const __pre = "rulerboard";
    const _C = {
      css_wrap: `framework-${__pre}-CSS`,

      ruler_wrap: `.${__pre}-ruler-wrap`,
      p2_wrap: `.${__pre}-p2-wrap`,
      compass_wrap: `.${__pre}-compass-wrap`,
      btn_opener: `.${__pre}-opener`,
      palette: `.${__pre}-palette`,
      menu: `.${__pre}-menu`,
      btn_line: `.${__pre}-btn-line`,
      btn_protractor: `.${__pre}-btn-protractor`,
      btn_protractor2: `.${__pre}-btn-p2`,
      btn_compass: `.${__pre}-btn-compass`,
      btn_ruler: `.${__pre}-btn-ruler`,
      btn_triangle: `.${__pre}-btn-triangle`,
      btn_delete: `.${__pre}-btn-delete`,

      active: ".active",

      m_protractor: _root_C.protractor,
      m_ruler: _root_C.ruler,
      m_triangle: _root_C.triangle,

      id: _root_C.id,
      x: _root_C.x
    }

    const _A = {
      _selectable: "data-selectable",
      module: "module",
      canvas: "canvas",
      lock: _root_A.lock
    }

    const _M = _root_M;
    const _E = $.extend({}, _root_E, {
      draw: "draw",
    });

    const _R = {
      buttonSize: 40,
      rotateImgHeight: 66,
      rotateImgSrc: "data:image/svg+xml,<?xml version='1.0' encoding='utf-8'?><!DOCTYPE svg PUBLIC '-//W3C//DTD SVG 1.1//EN' 'http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd'><svg version='1.1' xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' x='0px' y='0px' width='600px' height='990px' viewBox='0 0 600 990' xml:space='preserve'><circle style='fill:%23ff8d85;' cx='300' cy='300' r='300'/><g><path d='M300,444c-79.4,0-144-64.6-144-144s64.6-144,144-144s144,64.6,144,144h-48c0-52.93-43.07-96-96-96 s-96,43.07-96,96s43.07,96,96,96c33.81,0,64.51-17.28,82.1-46.21l41.01,24.94c-12.61,20.74-30.4,38.1-51.44,50.19 C349.96,437.4,325.17,444,300,444z' style='fill:white;'/><polygon points='475.51,230.31 432.85,347.99 341.21,262.73' style='fill:white;'/></g></svg>"
    }

    const _Config = {
      rulerSrc: "/comm/img/rulerboard/obj_ruler.png",
      triangleSrc: "/comm/img/rulerboard/obj_triangle.svg",
      flipedSrc: "/comm/img/rulerboard/obj_triangle_flip.svg",
      protractorSrc: "/comm/img/rulerboard/protractor.png",
      compassRulerSrc: "/comm/img/rulerboard/compassRuler.png",
      compassPencilSrc: "/comm/img/rulerboard/compassPencil.png",
      p2Src: "/comm/img/rulerboard/polar.png",
      p2Color: "#5eaaff",
      p2x: 960,
      p2y: 449,
      
      // 선 두께
      strokeWidth: 3,
      // palette
      strokeColor: "#ff0000, #00ff00, #0000ff, #000000",
      // 메뉴 좌우정렬
      menuAlign: "right",

      // 선 그리고 바로 활성화 지우기
      drawAndBlur: true,
      // shift 기능 쓸 때 허용 범위
      shiftGap: 10,
      // line 최소값
      minLine: 20,
      // 선택 영역 기본 색상
      selectionColor: "rgba(100, 100, 255, 0.3)"
    }

    const _State = {
      none: -1,
      line: 1,
      protractor: 2,
      compass: 5,
      ruler: 3,
      triangle: 4,
      protractor2: 9,

      to: function(_class) {
        switch(_C.x(_class)) {
          case _C.x(_C.btn_line):
            return _State.line;
            break;

          case _C.x(_C.btn_protractor):
          case _C.x(_C.m_protractor):
            return _State.protractor;
            break;

          case _C.x(_C.btn_protractor2):
            return _State.protractor2;
            break;
          
          case _C.x(_C.btn_compass):
            return _State.compass;
            break;

          case _C.x(_C.btn_ruler):
          case _C.x(_C.m_ruler):
            return _State.ruler;
            break;

          case _C.x(_C.btn_triangle):
          case _C.x(_C.m_triangle):
            return _State.triangle;
            break;

          default:
            return _State.none;
        }
      }
    }

    const _Z = {
      default: 0,
      ruler: 1,
      p2: 2,
      compass: 2
    }

    // fabricjs에 canvas가 생성될 때 id 중복되지 않도록 번호 생성
    let canvasCount = 0;

    const controlsOption = {
      "mtr": false,
      "bl": false,
      "br": false,
      "mb": false,
      "ml": false,
      "mr": false,
      "mt": false,
      "tl": false,
      "tr": false,
    }


    function initModule() {
      const owner = this;

      this.me = $(owner.element);

      // iPad와 iPhone은 drawAndBlur 금지 --> utilx.R.dummy로 해결
      //if(utilx.detect.isiOS() || utilx.detect.isiPad()) _Config.drawAndBlur = false;

      this.canvasWidth = this.options.width || 1920;
      this.canvasHeight = this.options.height || 898;
      if(!isNaN(this.canvasWidth)) this.canvasWidth = `${this.canvasWidth}px`;
      if(!isNaN(this.canvasHeight)) this.canvasHeight = `${this.canvasHeight}px`;

      this.menuAlign = this.options.menuAlign != null ? $.trim(this.options.menuAlign) : _Config.menuAlign;

      $("body").on(_E.keydown, function(e) {
        if(e.shiftKey) owner.isShiftKey = true;
      });

      $("body").on(_E.keyup, function(e) {
        if(e.shiftKey) owner.isShiftKey = false;
        switch(e.key) {
          case "Delete":
            clearSelected.call(owner);
            break;
        }
      });

      initDisplay.call(owner);

      // 공통 css 붙이기
      if(!(this.options.skipcss || utilx.exist$($(`#${_C.css_wrap}`, _root_C.root)))) {
        $(_root_C.root).append(getCSS.call(this));
      }
    }

    function initDisplay() {
      const owner = this;

      // canvas: fabricjs
      buildCanvas.call(this);
      this.$canvasWrap.hide();

      // ruler wrap
      this.$rulerWrap = $(`<div class='${_C.x(_C.ruler_wrap)}'></div>`);

      // opener
      this.$btnOpener = $(`<div class='${_C.x(_C.btn_opener)}' data-button='toggle: true;'></div>`);
      
      this.$btnOpener.on(click, function(e) {
        setTimeout(function() {
          show.call(owner, owner.$btnOpener.isActive$());
          setMenu.call(owner, _State.line);
        }, 0);
      });

      // palette
      let $palette;
      let colors = utilx.toArray(owner.options.strokeColor != null ? owner.options.strokeColor : _Config.strokeColor);
      if(colors != null && colors.length > 1) {
        $palette = $(`<div class="${_C.x(_C.palette)}" data-button=""></div>`);
        this.palette = new Palette($palette, colors);
        this.strokeColor = this.palette.getColor(0);

        $palette.on(_E.color, (e, _color)=>{
          owner.strokeColor = _color;
        });
      }
      else if(colors != null && colors.length == 1 && _M.isColor(colors[0])) {
        this.strokeColor = colors[0];
      }

      // menu
      this.$menuUI = $(codeMenuUI.call(this, this.options.menu));

      this.$menuButtons = this.$menuUI.children(`:not(${_C.btn_delete}, ${_C.btn_protractor2}, ${_C.btn_compass})`);
      this.$menuButtons.on(click, function(e) {
        let on = !$(this).isActive$();

        owner.$menuButtons.removeActive$();
        if(on) $(this).addActive$();
        
        // line
        if($(this).hasClass(_C.x(_C.btn_line))) {
          if(on) {
            setMenu.call(owner, _State.line);
          }
          else {
            owner.canvas.discardActiveObject();
            owner.canvas.requestRenderAll();
            setLock.call(owner, false);
          }

          checkPalette.call(owner);
        }
        // ruler
        else if($(this).hasClass(_C.x(_C.btn_ruler))) {
          if(on) {
            setMenu.call(owner, _State.ruler);
          }
          else {
            deactive.call(owner);
          }
        }
        // triangle
        else if($(this).hasClass(_C.x(_C.btn_triangle))) {
          if(on) {
            setMenu.call(owner, _State.triangle);
          }
          else {
            deactive.call(owner);
          }
        }
      });

      // protractor2
      $(_C.btn_protractor2, this.$menuUI).on(click, function(e) {
        showTool.call(owner, !$(this).isActive$(), _State.protractor2);
        showTool.call(owner, false, _State.compass);
      });

      // compass
      $(_C.btn_compass, this.$menuUI).on(click, function(e) {
        showTool.call(owner, !$(this).isActive$(), _State.compass);
        showTool.call(owner, false, _State.protractor2);
        checkPalette.call(owner);
      });

      // btn-delete
      $(_C.btn_delete, this.$menuUI).on(click, function(e) {
        owner.$menuButtons.removeActive$();
        clear.call(owner);
        showTool.call(owner, false, _State.protractor2);
        showTool.call(owner, false, _State.compass);
        checkPalette.call(owner);
      });

      // append
      this.me.append(this.$rulerWrap);

      // protractor2
      if(this.options.isRich) {
        this.$p2Wrap = $(`<div class="${_C.x(_C.p2_wrap)}"></div>`);
        this.me.append(this.$p2Wrap);

        this._P2 = new Protractor2(this.$p2Wrap, {
          imgSrc: _M.getPath(_Config.p2Src),
          pointColor: _Config.p2Color,
          btnHandle: _Config.p2Color,
          btnRotate: _Config.p2Color,
          origin: { x: _Config.p2x, y: _Config.p2y },
          cssWrap: _root_C.root,
          eventWrap: _root_C.root
        });
        showTool.call(this, false, _State.protractor2);

        this.$p2Wrap.on([
          "movestart",
          "rotatestart",
          "handlestart"
        ].join(" "), __resetMenus);
      }

      // compass
      this.$compassWrap = $(`<div class="${_C.x(_C.compass_wrap)}"></div>`);
      this.me.append(this.$compassWrap);

      // compass ruler 설정
      let useRuler = false;
      let rulerSrc = _M.getPath(_Config.compassRulerSrc);

      if(this.options.useCompassRuler != null) {
        if(typeof this.options.useCompassRuler == "boolean") useRuler = this.options.useCompassRuler;
        else if(typeof this.options.useCompassRuler == "string") {
          useRuler = true;
          rulerSrc = this.options.useCompassRuler;
        }
      }

      this._compass = new Compass(this.$compassWrap, {
        useRuler: useRuler,
        rulerSrc: rulerSrc,
        pencilSrc: _M.getPath(_Config.compassPencilSrc),
        pointColor: _Config.p2Color,
        btnHandle: _Config.p2Color,
        btnDraw: _Config.p2Color,
        origin: { x: _Config.p2x, y: _Config.p2y },
        cssWrap: _root_C.root,
        eventWrap: _root_C.root
      });
      showTool.call(owner, false, _State.compass);

      this.$compassWrap.on([
        "movestart",
        "rotatestart",
        "handlestart"
      ].join(" "), __resetMenus);

      this.$compassWrap.on(_E.draw, function(e, _o) {
        drawCircle.call(owner, _o);
      });

      // buttons
      this.me.append(this.$btnOpener);
      this.me.append(this.$menuUI);
      if(this.palette != null) this.me.append(this.palette.getWrap());

      /***** inner method *****/
      function __resetMenus(e) {
        setMenu.call(owner, _State.none);
      }
    }

    function buildCanvas() {
      const owner = this;

      // control buttons
      const size = _R.buttonSize;

      // canvas
      this.canvasID = $.trim(this.options.canvas) || `#${__pre}-canvas-${canvasCount++}`;
      if(this.canvasID.charAt(0) != "#") this.canvasID = `#${this.canvasID}`;

      let canvas = $(this.element).find(this.canvasID);
      if(!utilx.exist$(canvas)) {
        this.element.append(`<canvas id='${this.canvasID.substring(1)}' width='${this.canvasWidth}' height='${this.canvasHeight}'></canvas>`);
      }

      try {
        const ctx = $(this.element).find(this.canvasID)[0].getContext("2d", { willReadFrequently: true });
      } catch(err) {}

      this.canvas = new fabric.Canvas(this.canvasID.substring(1), { FX_DURATION:0 });
      this.canvas.selectionColor = _Config.selectionColor;

      $(this.element).data(_A.canvas, this.canvas);
      this.$canvasWrap = $(".canvas-container", this.me);

      // event handler
      // 개체 삭제할 때 선택된 상태인지 구별하기 위해 사용
      this.canvas.on("selection:created", function() {
        setTimeout(function() { owner.activeLines = owner.canvas.getActiveObjects(); }, 0);
      });
      this.canvas.on("selection:updated", function() {
        setTimeout(function() { owner.activeLines = owner.canvas.getActiveObjects(); }, 0);
      });
      this.canvas.on("selection:cleared", function() {
        owner.activeLines = null;
      });

      this.canvas.on("mouse:down", function(_o) {
        // 1. 선택 개체가 있으면 그리기 멈춤
        if(this.getActiveObjects().length > 0) {
          setMenu.call(owner, _State.line);
          return;
        }

        // 2. 그리기 허용 상태가 아니면 개체 생성으로 넘어감
        if(!enableDraw.call(owner)) {
          createRuler.call(owner, this.getPointer(_o.e));
          return;
        }

        deactive.call(owner);
        this.selectionColor = "rgba(0,0,0,0)";
        
        let p = this.getPointer(_o.e);
        let pos = [p.x, p.y, p.x, p.y];
        owner.origin = {x:p.x, y:p.y};

        owner.isDrawing = true;
        owner.line = __newLine(pos);
        if(!_Config.drawAndBlur) __setLine(owner.line);

        this.add(owner.line);
        
      });

      this.canvas.on("mouse:move", function(_o) {
        if(owner.isDrawing) {
          let p = this.getPointer(_o.e);
          let x = (owner.isShiftKey && Math.abs(owner.origin.x - p.x) <= _Config.shiftGap) ? owner.origin.x : p.x;
          let y = (owner.isShiftKey && Math.abs(owner.origin.y - p.y) <= _Config.shiftGap) ? owner.origin.y : p.y;
          owner.line.set({x2: x, y2: y});
          this.renderAll();
        }
      });

      this.canvas.on("mouse:up", function(_o) {
        // group에 활성화 표시 되는 것을 수정
        if(owner.isDrawing && owner.line != null) {
          // 선이 너무 짧아서 그리지 않은 것으로 간주
          if(_M.getDistance(_M.point(owner.line.x1, owner.line.y1), _M.point(owner.line.x2, owner.line.y2)) <= _Config.minLine) {
            if(_Config.drawAndBlur) __setLine(owner.line);
            this.remove(owner.line);
            this.requestRenderAll();
          }
          else {
            // 그린 후 바로 선택 상태 감추기
            if(_Config.drawAndBlur) {
              let temp = owner.line;
              setTimeout(function() {
                __setLine(temp);
                owner.canvas.discardActiveObject();
                owner.canvas.requestRenderAll();
                temp = null;
              }, 100);
            }
            else {
              this.discardActiveObject();
              this.setActiveObject(owner.line);
              this.requestRenderAll();
              //__setLine(owner.line);
            }

            owner.line = null;

          }
        }

        this.selectionColor = _Config.selectionColor;

        owner.isDrawing = false;
        owner.$rulerWrap.addActive$();
      });

      // group
      fabric.Group.prototype.cornerSize = size;
      fabric.Group.prototype.setControlsVisibility(controlsOption);

      // inner method
      function __newLine(_pos) {
        const m = new fabric.Line(_pos, {
          strokeWidth: owner.strokeWidth,
          stroke: owner.strokeColor,
          cache: true,
          hasBorders: false,
          selectable: true
        });

        const w = 2;

        m.setControlsVisibility(controlsOption);

        if(_Config.drawAndBlur) {
          // delete image
          const deleteImg = document.createElement("img");
          deleteImg.width = w;
          deleteImg.height = w;
          deleteImg.src = utilx.R.dummy();
          
          m.controls.customControl = new fabric.Control({
            x: 0.5,
            y: -0.5,
            offsetX: 1,
            offsetY: 1,
            cursorStyle: "pointer",
            cornerSize: w,

            render: function (ctx, left, top, styleOverride, fabricObject) {
              let size = w;
              ctx.save();
              ctx.translate(left, top);
              ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle));
              ctx.drawImage(deleteImg, -size/2, -size/2, size, size);
              ctx.restore();
            }
          });
        }

        return m;
      }

      function __setLine(_m) {
        const m = _m;

        m.lockRotation = false;
        m.lockScalingX = false;
        m.lockScalingY = false;
        m.hasBorders = true;
        m.cornerSize = size;
        m.dirty = true;

        if(m.controls != null) {
          // delete image
          const deleteImg = document.createElement("img");
          deleteImg.width = size;
          deleteImg.height = size;
          deleteImg.src = utilx.R.closeImage();
  
          m.controls.customControl = new fabric.Control({
            x: 0.5,
            y: -0.5,
            offsetX: 1,
            offsetY: 1,
            cursorStyle: "pointer",
            cornerSize: size,
            mouseDownHandler: function (e, vars) {
              e.stopPropagation();
              
              let target = vars.target;
              let canvas = target.canvas;
  
              // 활성화된 상태가 아니면 중단
              if(owner.activeLines == null || owner.activeLines.length <= 0) return;
  
              let isIt = false;
              for(let i=0; i<owner.activeLines.length; ++i) {
                if(
                  owner.activeLines[i].x1 == target.x1 &&
                  owner.activeLines[i].x2 == target.x2 &&
                  owner.activeLines[i].y1 == target.y1 &&
                  owner.activeLines[i].y2 == target.y2
                ) {
                  isIt = true;
                  break;
                }
              }
              if(!isIt) return;
    
              // 활성화 되었음
              if(target._objects) {
                for(let i=0; i< target._objects.length; ++i) {
                  canvas.remove(target._objects[i]);
                }
              }
              canvas.remove(target);
      
              try {
                canvas.discardActiveObject();
                canvas.requestRenderAll();
              }
              catch(error){ console.log("에러:삭제") };
            },
            render: function (ctx, left, top, styleOverride, fabricObject) {
              let size = this.cornerSize;
              ctx.save();
              ctx.translate(left, top);
              ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle));
              ctx.drawImage(deleteImg, -size/2, -size/2, size, size);
              ctx.restore();
            }
          });
        }

        /*
        m.transparentCorners = false;
        m.cornerColor = 'blue';
        m.cornerStyle = 'circle';

        // rotate image
        const rotateH = _R.rotateImgHeight;
        const rotateImg = document.createElement("img");
        rotateImg.width = size;
        rotateImg.height = rotateH;
        rotateImg.src = _R.rotateImgSrc;  //utilx.R.rotateImage();

        // 회전 조절점 customizing
        let options = $.extend({}, {
          x: 0,
          y: -0.5,
          offsetX: 0,
          offsetY: 0-size,
          cursorStyle: 'crosshair',
          actionHandler: fabric.controlsUtils.rotationWithSnapping,
          actionName: 'rotate',
          withConnection: true
        }, _R.rotateControl);

        m.controls.mtr = new fabric.Control(options);
        */

        return m;
      }
    }

    function drawCircle(_o) {
      const owner = this;
      const size = _R.buttonSize;

      let m = new fabric.Circle({
        left: parseInt(_o.x),
        top: parseInt(_o.y),
        radius: parseInt(_o.radius),
        strokeWidth: this.strokeWidth,
        stroke: this.strokeColor,
        fill: "transparent",
        cornerStyle: "circle",
        cornerSize: size
      });
      
      // delete image
      const deleteImg = document.createElement("img");
      deleteImg.width = size;
      deleteImg.height = size;
      deleteImg.src = utilx.R.closeImage();

      m.setControlsVisibility(controlsOption);
      
      m.controls.customControl = new fabric.Control({
        x: 0.5,
        y: -0.5,
        offsetX: 1,
        offsetY: 1,
        cursorStyle: "pointer",
        cornerSize: size,
        mouseDownHandler: function (e, vars) {
          e.stopPropagation();
          
          let target = vars.target;
          let canvas = target.canvas;
          
          // 활성화된 상태가 아니면 중단
          if(owner.activeLines == null || owner.activeLines.length <= 0) return;
          
          let isIt = false;
          for(let i=0; i<owner.activeLines.length; ++i) {
            if(
              owner.activeLines[i].x1 == target.x1 &&
              owner.activeLines[i].x2 == target.x2 &&
              owner.activeLines[i].y1 == target.y1 &&
              owner.activeLines[i].y2 == target.y2
            ) {
              isIt = true;
              break;
            }
          }
          if(!isIt) return;
            
          // 활성화 되었음
          if(target._objects) {
            for(let i=0; i< target._objects.length; ++i) {
              canvas.remove(target._objects[i]);
            }
          }
          canvas.remove(target);
          
          try {
            canvas.discardActiveObject();
            canvas.requestRenderAll();
          }
          catch(error){ console.log("에러:삭제") };
        },
        render: function (ctx, left, top, styleOverride, fabricObject) {
          //let size = this.cornerSize;
          ctx.save();
          ctx.translate(left, top);
          ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle));
          ctx.drawImage(deleteImg, -size/2, -size/2, size, size);
          ctx.restore();
        }
      });

      this.canvas.add(m);
    }

    function codeMenuUI(_list) {
      let list = _list != null ? utilx.toArray(_list) : ["l", "p", "c", "r", "t"];
      let hasDelete = false;

      let code = `<div class='${_C.x(_C.menu)}'>`;
      
      if(list == null || list.length <= 0) {
        code += `<div class='${_C.x(_C.btn_line)}' data-button></div>`;
      }
      else {
        for(let i=0; i<list.length; ++i) {
          switch(list[i].toLowerCase().charAt(0)) {
            // line
            case "l":
              code += `<div class='${_C.x(_C.btn_line)}' data-button></div>`;
              break;
  
            // protractor
            case "p":
              if(this.options.isRich) {
                code += `<div class='${_C.x(_C.btn_protractor2)}' data-button></div>`;
              }
              else {
                code += `<div class='${_C.x(_C.btn_protractor)}' data-button></div>`;
              }
              break;
  
            // compass
            case "c":
              code += `<div class='${_C.x(_C.btn_compass)}' data-button></div>`;
              break;
  
            // ruler
            case "r":
              code += `<div class='${_C.x(_C.btn_ruler)}' data-button></div>`;
              break;
  
            // triangle
            case "t":
              code += `<div class='${_C.x(_C.btn_triangle)}' data-button></div>`;
              break;

            // delete
            case "d":
              hasDelete = true;
              code += `<div class='${_C.x(_C.btn_delete)}' data-button></div>`;
              break;
          }
        }
      }
      
      if(!hasDelete) code += `<div class='${_C.x(_C.btn_delete)}' data-button></div>`;
      code += `</div>`;

      return code;
    }

    // createRuler: 자, 삼각자, 각도기 생성
    function createRuler(_p) {
      const owner = this;
      let c, $m;
      let x = _p.x;
      let y = _p.y;

      switch(getState.call(owner)) {
        case _State.protractor:
          c = new Protractor(owner.$rulerWrap, _Config.protractorSrc);
          $m = $(c.getBody());
          $m.data(_A.module, c);
          $m.css({"left": `${x}px`, "top": `${y}px`});
          $m.on(_E.select, function(e) {
            if($(this).hasClass(_C.x(_C.m_protractor))) {
              setMenu.call(owner, _State.to(_C.m_protractor));
            }
            // 순서 주의!
            setMenu.call(owner, _State.protractor);
            deactive.call(owner, $(this));
          });

          owner.$rulerWrap.append($m);
          deactive.call(owner, $m);
          break;

        case _State.ruler:
          c = new Ruler(owner.$rulerWrap, _Config.rulerSrc);
          $m = $(c.getBody());
          $m.data(_A.module, c);
          $m.css({"left": `${x}px`, "top": `${y}px`});
          $m.on(_E.select, function(e) {
            if($(this).hasClass(_C.x(_C.m_ruler))) {
              setMenu.call(owner, _State.to(_C.m_ruler));
            }
            // 순서 주의!
            setMenu.call(owner, _State.ruler);
            deactive.call(owner, $(this));
          });

          owner.$rulerWrap.append($m);
          deactive.call(owner, $m);
          break;

        case _State.triangle:
          c = new Triangle(owner.$rulerWrap, _Config.triangleSrc, _Config.flipedSrc);
          $m = $(c.getBody());
          $m.data(_A.module, c);
          $m.css({"left": `${x}px`, "top": `${y}px`});
          $m.on(_E.select, function(e) {
            if($(this).hasClass(_C.x(_C.m_triangle))) {
              setMenu.call(owner, _State.to(_C.m_triangle));
            }
            // 순서 주의!
            setMenu.call(owner, _State.triangle);
            deactive.call(owner, $(this));
          });

          owner.$rulerWrap.append($m);
          deactive.call(owner, $m);
          break;
      }
    }

    // setMenu: menu를 선택
    function setMenu(_state) {
      const owner = this;

      if(this.canvas == null) return;

      this.$menuButtons.removeActive$();
      setLock.call(this, false);

      switch(_state) {
        case _State.line:
          $(_C.btn_line, this.$menuUI).addActive$();
          deactive.call(this);
          setLock.call(this, true);
          break;

        case _State.protractor:
          $(_C.btn_protractor, this.$menuUI).addActive$();
          __notLine();
          break;

        case _State.compass:
          $(_C.btn_compass, this.$menuUI).addActive$();
          __notLine();
          break;

        case _State.ruler:
          $(_C.btn_ruler, this.$menuUI).addActive$();
          __notLine();
          break;

        case _State.triangle:
          $(_C.btn_triangle, this.$menuUI).addActive$();
          __notLine();
          break;

        case _State.none:
          __notLine();
          break;
      }
      
      // inner method
      function __notLine() {
        owner.canvas.discardActiveObject();
        owner.canvas.requestRenderAll();
        deactive.call(owner);
      }
    }

    // getState: menu를 이용하여 현재 선택된 상태를 알아냄
    function getState() {
      const owner = this;

      if(this.$rulerWrap.is(":visible")) {
        if(__check(_C.btn_line)) return _State.line;
        else if(__check(_C.btn_protractor)) return _State.protractor;
        else if(__check(_C.btn_ruler)) return _State.ruler;
        else if(__check(_C.btn_triangle)) return _State.triangle;

        // 중복해야 하는 기능이므로 가장 뒤에 배치
        else if(__check(_C.btn_protractor2)) return _State.protractor2;
        else if(__check(_C.btn_compass)) return _State.compass;
      }

      return _State.none;

      function __check(_n) {
        return utilx.exist$($(_n, owner.$menuUI)) && $(_n, owner.$menuUI).isActive$();
      }
    }

    // setLock: 개체 잠금 표시
    function setLock(_b) {
      this.$rulerWrap.each(function(_idx, _m) {
        $(this).data(_A.lock, _b);
      });
    }

    // deactive: $rulerWrap에 있는 개체들을 비활성화
    function deactive(_$m) {
      this.$rulerWrap.children().each(function(_idx, _m) {
        if($(this).data(_A.module) != null) {
          $(this).data(_A.module).setActive(false);
          $(this).css("z-index", _Z.default);
        }
      });
      if(utilx.exist$(_$m) && _$m.data(_A.module) != null) {
        _$m.data(_A.module).setActive(true);
        _$m.css("z-index", _Z.ruler);
      }
    }

    // clearSelected: 선택된 것 만 지움
    function clearSelected() {
      if(this.canvas != null) {
        let t = this.canvas.getActiveObjects();
        for(let i=0; i< t.length; ++i) {
          this.canvas.remove(t[i]);
        }
        this.canvas.discardActiveObject();  //!IMPORTANT: 순서 주의
        this.canvas.requestRenderAll();
      }

      if(utilx.exist$(this.$rulerWrap)) {
        this.$rulerWrap.children().each(function(_idx, _m) {
          if($(this).data(_A.module) != null && $(this).isActive$()) $(this).data(_A.module).destroy();
        });
      }
    }

    // clear: $canvasWrap과 $rulerWrap의 내용을 모두 지움
    function clear() {
      if(this.canvas != null) this.canvas.clear();

      if(utilx.exist$(this.$rulerWrap)) {
        this.$rulerWrap.children().each(function(_idx, _m) {
          if($(this).data(_A.module) != null) $(this).data(_A.module).destroy();
        });
      }
    }

    // show: 컨텐츠를 보이고 감춤
    function show(_b) {
      if(this.$menuUI.isActive$() != _b) {
        this.$menuUI.setActive$(_b);
        this.$btnOpener.setActive$(_b);

        if(_b) {
          this.$canvasWrap.show();
          this.$rulerWrap.show();
        }
        else {
          this.$canvasWrap.hide();
          this.$rulerWrap.hide();
        }

        if(_b) {
          this.isDrawing = false;
          this.$menuUI.children().removeActive$();
          this.canvas.discardActiveObject();
          this.canvas.requestRenderAll();

          deactive.call(this);

          // 메뉴 위치 자동 조정
          let x = "";
          let y = 0;

          if(this.menuAlign.toLowerCase() != "none") {
            let v = this.menuAlign.toLowerCase();

            if(v.charAt(0) == "r") x = `${parseInt(utilx.getNumber(this.$btnOpener.css("left"))) - (this.$menuUI.width() - this.$btnOpener.width())}px`;
            else if(v.charAt(0) == "c") x = `${parseInt(utilx.getNumber(this.$btnOpener.css("left"))) - ((this.$menuUI.width() - this.$btnOpener.width())>>1)}px`;
            else if(v.charAt(0) == "l") x = this.$btnOpener.css("left");
            else if(!isNaN(v)) x = `${v}px`;
            else x = v;

            this.$menuUI.css({
              "left": x,
              "top": `${y = parseInt(utilx.getNumber(this.$btnOpener.css("top"))) + this.$btnOpener.height()}px`
            });
            this.$menuUI.children().removeActive$();
          }

          if(this.palette != null) {
            const $p = this.palette.getWrap();
            const dx = $p.width() <= this.$menuUI.width() ? x : `${parseInt(utilx.getNumber(x)) + this.$menuUI.width() - $p.width()}px`;
            $p.css({
              "left": dx,
              "top": `${y + this.$menuUI.height()}px`
            });
          }
        }
        else {
          showTool.call(this, false, _State.protractor2);
          showTool.call(this, false, _State.compass);
          checkPalette.call(this);
        }
      }
    }

    // showTool: protractor2, compass 보이고 감춤
    function showTool(_b, _state) {
      let m, $btn;

      switch(_state) {
        case _State.protractor2:
          m = this._P2;
          $btn = $(_C.btn_protractor2, this.$menuUI);
          break;

        case _State.compass:
          m = this._compass;
          $btn = $(_C.btn_compass, this.$menuUI);
          break;

        default:
          return;
      }

      if(m != null) _b ? m.show() : m.hide();
      if(utilx.exist$($btn)) $btn.setActive$(_b);

      if(_b) {
        this.canvas.discardActiveObject();
        this.canvas.requestRenderAll();
        deactive.call(this);
      }
    }

    // enableDraw: 선긋기가 가능한 상황인지 여부
    function enableDraw() {
      return this.$menuUI.isActive$() && $(_C.btn_line, this.$menuUI).isActive$();
    }

    // checkPalette: Palette 관리
    function checkPalette() {
      let _b = this.$menuUI.isActive$() && ($(_C.btn_line, this.$menuUI).isActive$() || $(_C.btn_compass, this.$menuUI).isActive$());
      if(this.palette != null) this.palette.show(_b);
    }

    // getCSS: css 구성
    function getCSS() {
      const name = _C.css_wrap;
      const css = _M.css(`*[data-${RulerBoard.selector}]`);

      let code = `<style id='${name}' type='text/css'>\n`;
      code += css._(null, {
        "position": "absolute",
        "left": 0,
        "top": 0
      });
      code += css._(css.join(_C.btn_opener), {
        "position": "absolute",
        "display": "block"
      });
      code += css._(css.join(_C.menu), {
        "position": "absolute",
        "display": "none"
      });
      code += css._(css.join(`${_C.menu}${_C.active}`), {
        "display": "block"
      });
      code += css._(css.join(`${_C.palette}`), {
        "position": "absolute",
        "display": "none"
      });
      code += css._(css.join(`${_C.palette}${_C.active}`), {
        "display": "block"
      });

      code += css._(css.join(_C.ruler_wrap), {
        "position": "absolute",
        "display": "none",
        "left": 0,
        "top": 0,
        "pointer-events": "none"
      });
      code += css._(css.join(`${_C.ruler_wrap}${_C.active}`), {
        "pointer-events": "auto"
      });

      // protractor2 wrap
      code += css._(css.join(_C.p2_wrap), {
        "position": "absolute",
        "left": 0,
        "top": 0,
        "z-index": _Z.p2
      });

      // compass wrap
      code += css._(css.join(_C.compass_wrap), {
        "position": "absolute",
        "left": 0,
        "top": 0,
        "z-index": _Z.compass
      });

      return code;
    }


    return BaseUI.extend({
      init: function (element, options) {
        this._super(element, options);

        // 변수 초기화
        this.isRich = false;
        this.isShiftKey = false;
        this.isDrawing = false;
        this.line;
        this.origin = {x:0, y:0};

        this.strokeWidth = _Config.strokeWidth;
        this.strokeColor = utilx.toArray(_Config.strokeColor)[0];
        this.menuAlign = _Config.menuAlign;

        initModule.call(this);
      },
      reset: function() {
        clear.call(this);
        show.call(this, false);
      },
      destroy: function() {
        clear.call(this);
        show.call(this, false);

        if(utilx.exist$(this.$p2Wrap)) {
          this.$p2Wrap.off([
            "movestart",
            "rotatestart",
            "handlestart"
          ].join(" "));
        }

        if(utilx.exist$(this.$compassWrap)) {
          this.$compassWrap.off([
            "movestart",
            "rotatestart",
            "handlestart"
          ].join(" "));
        }

        $(FrameWork.wrapElement).off(click);
        if(this._super) this._super();
      },
      show: function() {
        show.call(this, true);
      },
      hide: function() {
        show.call(this, false);
      },
      draw: function(_o) {
        drawCircle.call(this, _o);
      }
    });
  })();

  var Ruler = (function () {
    const __pre = _root_C.x(_root_C.ruler);
    const _C = {
      box: `.${__pre}-box`,
      ruler: `.${__pre}-ruler`,
      ruler_area: `.${__pre}-ruler-area`,
      btn_rotate: `.${__pre}-btn-rotate`,
      btn_scale: `.${__pre}-btn-scale`,
      btn_close: `.${__pre}-btn-close`,

      eventWrap: _root_C.root,

      x: _root_C.x
    }

    const _A = _root_A;
    const _M = _root_M;
    const _E = _root_E;

    let w0 = 892;
    let h0 = 147;
    let minScale = 40;
    let maxScale = h0;
    let buttonSize = 40;
    let buttonGap = 0;
    let snapAngle = 15;
    let snapMove = 20;
    let scaleAdjust = 50;
    let rotateAdjust = 180;

    function initModule(_wrap, _src) {
      const owner = this;

      // for snap move
      this.origin = {x:0, y:0};
      
      // container
      this.$wrap = _wrap;
      
      // 개체 구성
      this.$body = $(`<div class="${__pre}"><div class="${_C.x(_C.box)}"></div></div>`);
      this.$body.css({
        "position": "absolute",
        "pointer-events": "none"
      });
      
      this.$box = $(_C.box, this.$body);
      this.$body.css({
        "position": "absolute",
        "left": 0,
        "top": 0,
      });
      
      this.$ruler = getRuler.call(this, w0, h0, _M.getPath(_src));
      this.$area = $("svg", this.$ruler);
      
      // .btn-scale
      this.$btnScale = $(`<div class="${_C.x(_C.btn_scale)}"><img src="${utilx.R.yImage()}" width='${buttonSize}px' height='${buttonSize}px' /></div>`);
      this.$btnScale.css({
        "position": "absolute",
        "left": `${0+buttonGap}px`,
        "top": `${0-h0+buttonGap}px`,
        "cursor": "pointer",
        "pointer-events": "auto"
      });
      $("img", this.$btnScale).css({
        "position": "absolute",
        "left": `${0-(buttonSize>>1)}px`,
        "top": `${0-(buttonSize>>1)}px`
      });
      
      // .btn-rotate
      this.$btnRotate = $(`<div class="${_C.x(_C.btn_rotate)}"><img src="${utilx.R.rotateImage()}" width='${buttonSize}px' height='${buttonSize}px' /></div>`);
      this.$btnRotate.css({
        "position": "absolute",
        "left": `${w0-buttonGap}px`,
        "top": `${0-buttonGap}px`,
        "cursor": "pointer",
        "pointer-events": "auto"
      });
      $("img", this.$btnRotate).css({
        "position": "absolute",
        "left": `${0-(buttonSize>>1)}px`,
        "top": `${0-(buttonSize>>1)}px`
      });
      
      // .btn-close
      this.$btnClose = $(`<div class="${_C.x(_C.btn_close)}"><img src="${utilx.R.closeImage()}" width='${buttonSize}px' height='${buttonSize}px' /></div>`);
      this.$btnClose.css({
        "position": "absolute",
        "left": `${0+buttonGap}px`,
        "top": `${0-buttonGap}px`,
        "cursor": "pointer",
        "pointer-events": "auto"
      });
      $("img", this.$btnClose).css({
        "position": "absolute",
        "left": `${0-(buttonSize>>1)}px`,
        "top": `${0-(buttonSize>>1)}px`
      });
      
      // append
      this.$box.append(this.$ruler);
      this.$box.append(this.$btnScale);
      this.$box.append(this.$btnRotate);
      this.$box.append(this.$btnClose);

      // event handler
      this.$area.on(_E.touchstart, __onTouchStart);
      this.$btnScale.on(_E.touchstart, __onScaleStart);
      this.$btnRotate.on(_E.touchstart, __onRotateStart);
      this.$btnClose.on(click, function(e) {
        destroy.call(owner);
      });

      const $base = $(_C.eventWrap);
      $base.on(_E.touchmove + _C.btn_scale, __onScaleMove);
      $base.on(_E.touchend + _C.btn_scale, __onScaleEnd);
      $base.on(_E.mouseleave + _C.btn_scale, __onScaleEnd);
      
      $base.on(_E.touchmove + _C.btn_rotate, __onRotateMove);
      $base.on(_E.touchend + _C.btn_rotate, __onRotateEnd);
      $base.on(_E.mouseleave + _C.btn_rotate, __onRotateEnd);
      
      $base.on(_E.touchmove + _C.ruler_area, __onTouchMove);
      $base.on(_E.touchend + _C.ruler_area, __onTouchEnd);
      $base.on(_E.mouseleave + _C.ruler_area, __onTouchEnd);

      if(!isMobile) {
        $("body").on(_E.keydown, function(e) {
          if(e.shiftKey) {
            owner.isShiftKey = true;
          }
        });
      
        $("body").on(_E.keyup, function(e) {
          if(!e.shiftKey) {
            owner.isShiftKey = false;
          }
          else {
            // 아직 shift key가 눌려있음
          }
        });
      }

      function __onScaleStart(e) {
        owner.isScale = true;

        e.preventDefault();
        e.stopPropagation();
      }

      function __onScaleMove(e) {
        if(owner.isScale) {
          if(!e.originalEvent) return;
    
          let target = owner.$body;
    
          let pageX = e.pageX;
          let pageY = e.pageY;
    
          if(e.originalEvent.changedTouches) {
            pageX = e.originalEvent.changedTouches[0].clientX;
            pageY = e.originalEvent.changedTouches[0].clientY;
          }
    
          let moveX = (pageX - owner.$wrap.offset().left) * _M.zoom();
          let moveY = (pageY - owner.$wrap.offset().top) * _M.zoom();
    
          if(this.fullscreen) {
            moveX = pageX - owner.$wrap.offset().left;
            moveY = pageY - owner.$wrap.offset().top;
          }
    
          let itemX = (target.offset().left - owner.$wrap.offset().left) * _M.zoom();
          let itemY = (target.offset().top - owner.$wrap.offset().top) * _M.zoom();

          let d = _M.getDistance(_M.point(moveX, moveY), _M.point(itemX, itemY));
          if(owner.isShiftKey) d = Math.floor(d/scaleAdjust) * scaleAdjust;
          if(d < minScale) d = minScale;
          else if(d > maxScale) d = maxScale;

          const f = d/h0;

          owner.$ruler.css({"transform": `scale(${f})`});
          owner.$btnScale.css({"top": `${0-Math.round(f*h0)+buttonGap}px`});
          owner.$btnRotate.css({"left": `${Math.round(f*w0)-buttonGap}px`});

          e.preventDefault();
          e.stopPropagation();
        }
      }

      function __onScaleEnd(e) {
        if(owner.isMoving && owner.isScale) {
          e.preventDefault();
          e.stopPropagation();
        }
    
        owner.isScale = false;
      }

      function __onRotateStart(e) {
        owner.isRotate = true;
        
        e.preventDefault();
        e.stopPropagation();
      }
    
      function __onRotateMove(e) {
        if(owner.isRotate) {
          if(!e.originalEvent) return;
    
          let target = owner.$body;
    
          let pageX = e.pageX;
          let pageY = e.pageY;
    
          if(e.originalEvent.changedTouches) {
            pageX = e.originalEvent.changedTouches[0].clientX;
            pageY = e.originalEvent.changedTouches[0].clientY;
          }
    
          let moveX = (pageX - owner.$wrap.offset().left) * _M.zoom();
          let moveY = (pageY - owner.$wrap.offset().top) * _M.zoom();
    
          if(this.fullscreen) {
            moveX = pageX - owner.$wrap.offset().left;
            moveY = pageY - owner.$wrap.offset().top;
          }
    
          let itemX = (target.offset().left - owner.$wrap.offset().left) * _M.zoom();
          let itemY = (target.offset().top - owner.$wrap.offset().top) * _M.zoom();
          let angle = _M.getAngle(_M.point(moveX, moveY), _M.point(itemX, itemY)) + rotateAdjust;
    
          if(owner.isShiftKey) angle = Math.round(angle/snapAngle) * snapAngle;
    
          owner.$box.css({"transform": `rotate(${angle}deg)`});
    
          e.preventDefault();
          e.stopPropagation();
        }
         
      }
    
      function __onRotateEnd(e) {
        if(owner.isMoving && owner.isRotate) {
          e.preventDefault();
          e.stopPropagation();
        }
    
        owner.isRotate = false;
      }
    
      function __onTouchStart(e) {
        let pageX = e.pageX;
        let pageY = e.pageY;
        let target = owner.$body;

        if(target.data(_A.lock)) return;
    
        owner.isMoving = true;
    
        if (e.originalEvent.changedTouches) {
          pageX = e.originalEvent.changedTouches[0].clientX;
          pageY = e.originalEvent.changedTouches[0].clientY;
        }

        owner.origin = {x: pageX, y: pageY};
    
        owner.startX = (target.offset().left - owner.$wrap.offset().left - pageX) * _M.zoom();
        owner.startY = (target.offset().top - owner.$wrap.offset().top - pageY) * _M.zoom();

        owner.$body.trigger(_E.select);
        setActive.call(owner, true);
    
        e.preventDefault();
        e.stopPropagation();
      }
    
      function __onTouchMove(e) {
        if(owner.isMoving && !owner.isScale && !owner.isRotate) {
          let pageX = e.pageX;
          let pageY = e.pageY;
          let target = owner.$body;
    
          if (e.originalEvent.changedTouches) {
            pageX = e.originalEvent.changedTouches[0].clientX;
            pageY = e.originalEvent.changedTouches[0].clientY;
          }
    
          let targetX = pageX * _M.zoom();
          let targetY = pageY * _M.zoom();

          if(owner.isShiftKey) {
            if(Math.abs(pageX - owner.origin.x) <= snapMove && Math.abs(pageY - owner.origin.y) > snapMove) targetX = owner.origin.x * _M.zoom();
            if(Math.abs(pageX - owner.origin.x) > snapMove && Math.abs(pageY - owner.origin.y) <= snapMove) targetY = owner.origin.y * _M.zoom();
          }
    
          target.css({
            "left": `${targetX + owner.startX}px`,
            "top": `${targetY + owner.startY}px`
          });
    
          e.preventDefault();
          e.stopPropagation();
        }
      }
    
      function __onTouchEnd(e) {
        if(owner.isMoving) {
          e.preventDefault();
          e.stopPropagation();
        }
    
        owner.isMoving = false;
      }
    }

    function getRuler(_w, _h, _src) {
      const $ruler = $(`<div class="${_C.x(_C.ruler)}"></div>`);
      const $img = $(`<img src="${_src}" width="${_w}px" height="${_h}px" />`);
      const $area = $(__svg(_w, _h));

      $ruler.css({
        "position": "absolute"
      });
      
      $img.css({
        "position": "absolute",
        "top": `${0-_h}px`,
        "pointer-events": "none"
      });

      $area.css({
        "position": "absolute",
        "top": `${0-_h}px`
      });

      $("path", $area).css({
        "pointer-events": "auto",
        "cursor": "pointer"
      });

      $ruler.append($img);
      $ruler.append($area);

      return $ruler;

      function __svg(_w, _h) {
        let path = "M";
        path += " 0";
        path += " 0";
        path += " " + _w;
        path += " 0";
        path += " " + _w;
        path += " " + _h;
        path += " 0";
        path += " " + _h;
        path += " Z";

        let fill = "rgba(256,256,256,0)";
        let v = [0 - _w/2, 0 - _h/2, _w, _h].join(" ");
        let c = `<svg class="${_C.x(_C.ruler_area)} viewBox="${v}" width="${_w}" height="${_h}" xmlns="http://www.w3.org/2000/svg">`;
        c += `<path d="${path}" fill="${fill}" />`;
        c += `</svg>`;
        return c;
      }
    }

    function destroy() {
      this.$body.remove();
    }

    function setActive(_b) {
      if(_b) {
        this.$body.addActive$();
        this.$btnScale.show();
        this.$btnRotate.show();
        this.$btnClose.show();
      }
      else {
        this.$body.removeActive$();
        this.$btnScale.hide();
        this.$btnRotate.hide();
        this.$btnClose.hide();
      }
    }
    
    return Class.extend({
      init: function(_wrap, _src) {
        initModule.call(this, _wrap, _src);
      },
      destroy: destroy,
      getBody: function() {
        return this.$body;
      },
      setActive: setActive
    });
  })();

  var Triangle = (function () {
    const __pre = _root_C.x(_root_C.triangle);
    const _C = {
      box: `.${__pre}-box`,
      a: `.${__pre}-a`,
      b: `.${__pre}-b`,
      ruler: `.${__pre}-ruler`,
      ruler_area: `.${__pre}-ruler-area`,
      btn_rotate: `.${__pre}-btn-rotate`,
      btn_scale: `.${__pre}-btn-scale`,
      btn_scale_fliped: `.${__pre}-btn-scale-fliped`,
      btn_close: `.${__pre}-btn-close`,
      btn_flip: `.${__pre}-btn-flip`,

      eventWrap: _root_C.root,

      x: _root_C.x
    }

    const _A = _root_A;
    const _M = _root_M;
    const _E = _root_E;

    let w0 = 520;
    let h0 = 304;
    let minScale = 100;
    let maxScale = h0;
    let buttonSize = 40;
    let buttonGap = 0;
    let snapAngle = 15;
    let snapMove = 20;
    let scaleAdjust = 50;
    let rotateAdjust = 180;

    function initModule(_wrap, _src, _src2) {
      const owner = this;

      // for snap move
      this.origin = {x:0, y:0};
      
      // container
      this.$wrap = _wrap;
      
      // 개체 구성
      this.$body = $(`<div class="${__pre}"><div class="${_C.x(_C.box)}"></div></div>`);
      this.$body.css({
        "position": "absolute",
        "pointer-events": "none"
      });
      
      this.$box = $(_C.box, this.$body);
      this.$body.css({
        "position": "absolute",
        "left": 0,
        "top": 0,
      });
      
      this.$normal = $(`<div class="${_C.x(_C.a)}"></div>`);
      this.$normal.append(getRuler.call(this, w0, h0, _M.getPath(_src)));

      if(_src2 == _src) _src2 = null;
      this.$fliped = $(`<div class="${_C.x(_C.b)}"></div>`);
      this.$fliped.append(getFliped.call(this, w0, h0, _M.getPath(_src2 || _src), _src2==null));
      
      // .btn-scale
      this.$btnScale = $(`<div class="${_C.x(_C.btn_scale)}"><img src="${utilx.R.yImage()}" width='${buttonSize}px' height='${buttonSize}px' /></div>`);
      this.$btnScale.css({
        "position": "absolute",
        "left": `${0+buttonGap}px`,
        "top": `${0-h0+buttonGap}px`,
        "cursor": "pointer",
        "pointer-events": "auto"
      });
      $("img", this.$btnScale).css({
        "position": "absolute",
        "left": `${0-(buttonSize>>1)}px`,
        "top": `${0-(buttonSize>>1)}px`
      });

      this.$btnScale2 = $(`<div class="${_C.x(_C.btn_scale_fliped)}"><img src="${utilx.R.yImage()}" width='${buttonSize}px' height='${buttonSize}px' /></div>`);
      this.$btnScale2.css({
        "position": "absolute",
        "left": `${0+buttonGap}px`,
        "top": `${0+h0+buttonGap}px`,
        "cursor": "pointer",
        "pointer-events": "auto"
      });
      $("img", this.$btnScale2).css({
        "position": "absolute",
        "left": `${0-(buttonSize>>1)}px`,
        "top": `${0-(buttonSize>>1)}px`
      });
      
      // .btn-rotate
      this.$btnRotate = $(`<div class="${_C.x(_C.btn_rotate)}"><img src="${utilx.R.rotateImage()}" width='${buttonSize}px' height='${buttonSize}px' /></div>`);
      this.$btnRotate.css({
        "position": "absolute",
        "left": `${w0-buttonGap}px`,
        "top": `${0-buttonGap}px`,
        "cursor": "pointer",
        "pointer-events": "auto"
      });
      $("img", this.$btnRotate).css({
        "position": "absolute",
        "left": `${0-(buttonSize>>1)}px`,
        "top": `${0-(buttonSize>>1)}px`
      });
      
      // .btn-close
      this.$btnClose = $(`<div class="${_C.x(_C.btn_close)}"><img src="${utilx.R.closeImage()}" width='${buttonSize}px' height='${buttonSize}px' /></div>`);
      this.$btnClose.css({
        "position": "absolute",
        "left": `${0+buttonGap}px`,
        "top": `${0-buttonGap}px`,
        "cursor": "pointer",
        "pointer-events": "auto"
      });
      $("img", this.$btnClose).css({
        "position": "absolute",
        "left": `${0-(buttonSize>>1)}px`,
        "top": `${0-(buttonSize>>1)}px`
      });

      // .btn-flip
      this.$btnFlip = $(`<div class="${_C.x(_C.btn_flip)}"><img src="${utilx.R.xImage()}" width='${buttonSize}px' height='${buttonSize}px' /></div>`);
      this.$btnFlip.css({
        "position": "absolute",
        "left": `${0-(buttonSize+buttonGap)}px`,
        "top": `${0-buttonGap}px`,
        "cursor": "pointer",
        "pointer-events": "auto"
      });
      $("img", this.$btnFlip).css({
        "position": "absolute",
        "left": `${0-(buttonSize>>1)}px`,
        "top": `${0-(buttonSize>>1)}px`
      });
      
      // append
      this.$box.append(this.$normal);
      this.$box.append(this.$fliped);
      this.$box.append(this.$btnScale);
      this.$box.append(this.$btnScale2);
      this.$box.append(this.$btnRotate);
      this.$box.append(this.$btnClose);
      this.$box.append(this.$btnFlip);

      flip.call(this, false);

      // event handler
      $("svg", this.$box).on(_E.touchstart, __onTouchStart);
      this.$btnScale.on(_E.touchstart, __onScaleStart);
      this.$btnScale2.on(_E.touchstart, __onScaleStart);
      this.$btnRotate.on(_E.touchstart, __onRotateStart);
      this.$btnClose.on(_E.click, function(e) {
        destroy.call(owner);
      });
      this.$btnFlip.on(_E.click, function(e) {
        flip.call(owner, !owner.isFliped);
      })

      const $base = $(_C.eventWrap);
      $base.on(_E.touchmove + _C.btn_scale, __onScaleMove);
      $base.on(_E.touchend + _C.btn_scale, __onScaleEnd);
      $base.on(_E.mouseleave + _C.btn_scale, __onScaleEnd);

      $base.on(_E.touchmove + _C.btn_scale_fliped, __onScaleMove);
      $base.on(_E.touchend + _C.btn_scale_fliped, __onScaleEnd);
      $base.on(_E.mouseleave + _C.btn_scale_fliped, __onScaleEnd);
      
      $base.on(_E.touchmove + _C.btn_rotate, __onRotateMove);
      $base.on(_E.touchend + _C.btn_rotate, __onRotateEnd);
      $base.on(_E.mouseleave + _C.btn_rotate, __onRotateEnd);
      
      $base.on(_E.touchmove + _C.ruler_area, __onTouchMove);
      $base.on(_E.touchend + _C.ruler_area, __onTouchEnd);
      $base.on(_E.mouseleave + _C.ruler_area, __onTouchEnd);

      if(!isMobile) {
        $("body").on(_E.keydown, function(e) {
          if(e.shiftKey) {
            owner.isShiftKey = true;
          }
        });
      
        $("body").on(_E.keyup, function(e) {
          if(!e.shiftKey) {
            owner.isShiftKey = false;
          }
          else {
            // 아직 shift key가 눌려있음
          }
        });
      }

      function __onScaleStart(e) {
        owner.isScale = true;

        e.preventDefault();
        e.stopPropagation();
      }

      function __onScaleMove(e) {
        if(owner.isScale) {
          if(!e.originalEvent) return;
    
          let target = owner.$body;
    
          let pageX = e.pageX;
          let pageY = e.pageY;
    
          if(e.originalEvent.changedTouches) {
            pageX = e.originalEvent.changedTouches[0].clientX;
            pageY = e.originalEvent.changedTouches[0].clientY;
          }
    
          let moveX = (pageX - owner.$wrap.offset().left) * _M.zoom();
          let moveY = (pageY - owner.$wrap.offset().top) * _M.zoom();
    
          if(this.fullscreen) {
            moveX = pageX - owner.$wrap.offset().left;
            moveY = pageY - owner.$wrap.offset().top;
          }
    
          let itemX = (target.offset().left - owner.$wrap.offset().left) * _M.zoom();
          let itemY = (target.offset().top - owner.$wrap.offset().top) * _M.zoom();

          let d = _M.getDistance(_M.point(moveX, moveY), _M.point(itemX, itemY));
          if(owner.isShiftKey) d = Math.floor(d/scaleAdjust) * scaleAdjust;
          if(d < minScale) d = minScale;
          else if(d > maxScale) d = maxScale;

          const f = d/h0;

          owner.$normal.css({"transform": `scale(${f})`});
          owner.$fliped.css({"transform": `scale(${f})`});
          owner.$btnScale.css({"top": `${0-Math.round(f*h0)+buttonGap}px`});
          owner.$btnScale2.css({"top": `${0+Math.round(f*h0)+buttonGap}px`});
          owner.$btnRotate.css({"left": `${Math.round(f*w0)-buttonGap}px`});

          e.preventDefault();
          e.stopPropagation();
        }
      }

      function __onScaleEnd(e) {
        if(owner.isMoving && owner.isScale) {
          e.preventDefault();
          e.stopPropagation();
        }
    
        owner.isScale = false;
      }

      function __onRotateStart(e) {
        owner.isRotate = true;
        
        e.preventDefault();
        e.stopPropagation();
      }
    
      function __onRotateMove(e) {
        if(owner.isRotate) {
          if(!e.originalEvent) return;
    
          let target = owner.$body;
    
          let pageX = e.pageX;
          let pageY = e.pageY;
    
          if(e.originalEvent.changedTouches) {
            pageX = e.originalEvent.changedTouches[0].clientX;
            pageY = e.originalEvent.changedTouches[0].clientY;
          }
    
          let moveX = (pageX - owner.$wrap.offset().left) * _M.zoom();
          let moveY = (pageY - owner.$wrap.offset().top) * _M.zoom();
    
          if(this.fullscreen) {
            moveX = pageX - owner.$wrap.offset().left;
            moveY = pageY - owner.$wrap.offset().top;
          }
    
          let itemX = (target.offset().left - owner.$wrap.offset().left) * _M.zoom();
          let itemY = (target.offset().top - owner.$wrap.offset().top) * _M.zoom();
          let angle = _M.getAngle(_M.point(moveX, moveY), _M.point(itemX, itemY)) + rotateAdjust;
    
          if(owner.isShiftKey) angle = Math.round(angle/snapAngle) * snapAngle;
    
          owner.$box.css({"transform": `rotate(${angle}deg)`});
    
          e.preventDefault();
          e.stopPropagation();
        }
         
      }
    
      function __onRotateEnd(e) {
        if(owner.isMoving && owner.isRotate) {
          e.preventDefault();
          e.stopPropagation();
        }
    
        owner.isRotate = false;
      }
    
      function __onTouchStart(e) {
        let pageX = e.pageX;
        let pageY = e.pageY;
        let target = owner.$body;

        if(target.data(_A.lock)) return;
    
        owner.isMoving = true;
    
        if (e.originalEvent.changedTouches) {
          pageX = e.originalEvent.changedTouches[0].clientX;
          pageY = e.originalEvent.changedTouches[0].clientY;
        }
    
        owner.origin = {x: pageX, y: pageY};

        owner.startX = (target.offset().left - owner.$wrap.offset().left - pageX) * _M.zoom();
        owner.startY = (target.offset().top - owner.$wrap.offset().top - pageY) * _M.zoom();

        owner.$body.trigger(_E.select);
        setActive.call(owner, true);
    
        e.preventDefault();
        e.stopPropagation();
      }
    
      function __onTouchMove(e) {
        if(owner.isMoving && !owner.isScale && !owner.isRotate) {
          let pageX = e.pageX;
          let pageY = e.pageY;
          let target = owner.$body;
    
          if (e.originalEvent.changedTouches) {
            pageX = e.originalEvent.changedTouches[0].clientX;
            pageY = e.originalEvent.changedTouches[0].clientY;
          }
    
          let targetX = pageX * _M.zoom();
          let targetY = pageY * _M.zoom();

          if(owner.isShiftKey) {
            if(Math.abs(pageX - owner.origin.x) <= snapMove && Math.abs(pageY - owner.origin.y) > snapMove) targetX = owner.origin.x * _M.zoom();
            if(Math.abs(pageX - owner.origin.x) > snapMove && Math.abs(pageY - owner.origin.y) <= snapMove) targetY = owner.origin.y * _M.zoom();
          }
    
          target.css({
            "left": `${targetX + owner.startX}px`,
            "top": `${targetY + owner.startY}px`
          });
    
          e.preventDefault();
          e.stopPropagation();
        }
      }
    
      function __onTouchEnd(e) {
        if(owner.isMoving) {
          e.preventDefault();
          e.stopPropagation();
        }
    
        owner.isMoving = false;
      }
    }

    function getRuler(_w, _h, _src) {
      const $ruler = $(`<div class="${_C.x(_C.ruler)}"></div>`);
      const $img = $(`<img src="${_src}" width="${_w}px" height="${_h}px" />`);
      const $area = $(__svg(_w, _h));

      $ruler.css({
        "position": "absolute"
      });
      
      $img.css({
        "position": "absolute",
        "top": `${0-_h}px`,
        "pointer-events": "none"
      });

      $area.css({
        "position": "absolute",
        "top": `${0-_h}px`
      });

      $("path", $area).css({
        "pointer-events": "auto",
        "cursor": "pointer"
      });

      $ruler.append($img);
      $ruler.append($area);

      return $ruler;

      function __svg(_w, _h) {
        let path = "M";
        path += " 0";
        path += " 0";
        path += " " + _w;
        path += " " + _h;
        path += " 0";
        path += " " + _h;
        path += " Z";

        let fill = "rgba(256,256,256,0)";
        let v = [0 - _w/2, 0 - _h/2, _w, _h].join(" ");
        let c = `<svg class="${_C.x(_C.ruler_area)} viewBox="${v}" width="${_w}" height="${_h}" xmlns="http://www.w3.org/2000/svg">`;
        c += `<path d="${path}" fill="${fill}" />`;
        c += `</svg>`;
        return c;
      }
    }

    function getFliped(_w, _h, _src, _flip) {
      const $ruler = $(`<div class="${_C.x(_C.ruler)}"></div>`);
      const $img = $(`<img src="${_src}" width="${_w}px" height="${_h}px" />`);
      const $area = $(__svg(_w, _h));

      $ruler.css({
        "position": "absolute"
      });
      
      $img.css({
        "position": "absolute",
        "top": `${0}px`,
        "pointer-events": "none",
        "transform": `scaleY(${_flip?-1:1})`
      });

      $area.css({
        "position": "absolute",
        "top": `${0}px`
      });

      $("path", $area).css({
        "pointer-events": "auto",
        "cursor": "pointer"
      });

      $ruler.append($img);
      $ruler.append($area);

      return $ruler;

      function __svg(_w, _h) {
        let path = "M";
        path += " 0";
        path += " 0";
        path += " " + _w;
        path += " 0";
        path += " 0";
        path += " " + _h;
        path += " Z";

        let fill = "rgba(256,256,256,0)";
        let v = [0 - _w/2, 0 - _h/2, _w, _h].join(" ");
        let c = `<svg class="${_C.x(_C.ruler_area)} viewBox="${v}" width="${_w}" height="${_h}" xmlns="http://www.w3.org/2000/svg">`;
        c += `<path d="${path}" fill="${fill}" />`;
        c += `</svg>`;
        return c;
      }
    }

    function flip(_b) {
      this.isFliped = _b;

      if(this.isFliped) {
        this.$normal.hide();
        this.$fliped.show();
        this.$btnScale.hide();
        this.$btnScale2.show();
      }
      else {
        this.$normal.show();
        this.$fliped.hide();
        this.$btnScale.show();
        this.$btnScale2.hide();
      }
    }

    function destroy() {
      this.$body.remove();
    }

    function setActive(_b) {
      if(_b) {
        this.$body.addActive$();
        this.$btnRotate.show();
        this.$btnClose.show();
        this.$btnFlip.show();

        if(this.isFliped) {
          this.$btnScale.hide();
          this.$btnScale2.show();
        }
        else {
          this.$btnScale.show();
          this.$btnScale2.hide();
        }
      }
      else {
        this.$body.removeActive$();
        this.$btnScale.hide();
        this.$btnScale2.hide();
        this.$btnRotate.hide();
        this.$btnClose.hide();
        this.$btnFlip.hide();
      }
    }
    
    return Class.extend({
      init: function(_wrap, _src, _src2) {
        initModule.call(this, _wrap, _src, _src2);
      },
      destroy: destroy,
      getBody: function() {
        return this.$body;
      },
      setActive: setActive
    });
  })();

  var Protractor = (function () {
    const __pre = _root_C.x(_root_C.protractor);
    const _C = {
      box: `.${__pre}-box`,
      ruler: `.${__pre}-ruler`,
      ruler_area: `.${__pre}-ruler-area`,
      btn_rotate: `.${__pre}-btn-rotate`,
      btn_scale: `.${__pre}-btn-scale`,
      btn_close: `.${__pre}-btn-close`,

      eventWrap: _root_C.root,

      x: _root_C.x
    }

    const _A = _root_A;
    const _M = _root_M;
    const _E = _root_E;

    let w0 = 654;
    let h0 = 369;
    let minScale = 160;
    let maxScale = w0>>1;
    let bottom = 41;
    let buttonSize = 40;
    let buttonGap = 0;
    let snapAngle = 15;
    let snapMove = 20;
    let rotateAdjust = 180 - 7;

    function initModule(_wrap, _src) {
      const owner = this;

      // for snap move
      this.origin = {x:0, y:0};
      
      // container
      this.$wrap = _wrap;
      
      // 개체 구성
      this.$body = $(`<div class="${__pre}"><div class="${_C.x(_C.box)}"></div></div>`);
      this.$body.css({
        "position": "absolute",
        "pointer-events": "none"
      });
      
      this.$box = $(_C.box, this.$body);
      this.$body.css({
        "position": "absolute",
        "left": 0,
        "top": 0,
      });
      
      this.$ruler = getRuler.call(this, w0, h0, _M.getPath(_src));
      this.$area = $("svg", this.$ruler);

      // .btn-scale
      this.$btnScale = $(`<div class="${_C.x(_C.btn_scale)}"><img src="${utilx.R.xImage()}" width='${buttonSize}px' height='${buttonSize}px' /></div>`);
      this.$btnScale.css({
        "position": "absolute",
        "left": `${0-(w0>>1)+buttonGap}px`,
        "top": `${bottom-buttonGap}px`,
        "cursor": "pointer",
        "pointer-events": "auto"
      });
      $("img", this.$btnScale).css({
        "position": "absolute",
        "left": `${0-(buttonSize>>1)}px`,
        "top": `${0-(buttonSize>>1)}px`
      });
      
      // .btn-rotate
      this.$btnRotate = $(`<div class="${_C.x(_C.btn_rotate)}"><img src="${utilx.R.rotateImage()}" width='${buttonSize}px' height='${buttonSize}px' /></div>`);
      this.$btnRotate.css({
        "position": "absolute",
        "left": `${(w0>>1)-buttonGap}px`,
        "top": `${bottom-buttonGap}px`,
        "cursor": "pointer",
        "pointer-events": "auto"
      });
      $("img", this.$btnRotate).css({
        "position": "absolute",
        "left": `${0-(buttonSize>>1)}px`,
        "top": `${0-(buttonSize>>1)}px`
      });
      
      // .btn-close
      this.$btnClose = $(`<div class="${_C.x(_C.btn_close)}"><img src="${utilx.R.closeImage()}" width='${buttonSize}px' height='${buttonSize}px' /></div>`);
      this.$btnClose.css({
        "position": "absolute",
        "left": `${0+buttonGap}px`,
        "top": `${bottom-buttonGap}px`,
        "cursor": "pointer",
        "pointer-events": "auto"
      });
      $("img", this.$btnClose).css({
        "position": "absolute",
        "left": `${0-(buttonSize>>1)}px`,
        "top": `${0-(buttonSize>>1)}px`
      });
      
      // append
      this.$box.append(this.$ruler);
      this.$box.append(this.$btnScale);
      this.$box.append(this.$btnRotate);
      this.$box.append(this.$btnClose);

      // event handler
      this.$area.on(_E.touchstart, __onTouchStart);
      this.$btnScale.on(_E.touchstart, __onScaleStart);
      this.$btnRotate.on(_E.touchstart, __onRotateStart);
      this.$btnClose.on(_E.click, function(e) {
        destroy.call(owner);
      });

      const $base = $(_C.eventWrap);
      $base.on(_E.touchmove + _C.btn_scale, __onScaleMove);
      $base.on(_E.touchend + _C.btn_scale, __onScaleEnd);
      $base.on(_E.mouseleave + _C.btn_scale, __onScaleEnd);
      
      $base.on(_E.touchmove + _C.btn_rotate, __onRotateMove);
      $base.on(_E.touchend + _C.btn_rotate, __onRotateEnd);
      $base.on(_E.mouseleave + _C.btn_rotate, __onRotateEnd);
      
      $base.on(_E.touchmove + _C.ruler_area, __onTouchMove);
      $base.on(_E.touchend + _C.ruler_area, __onTouchEnd);
      $base.on(_E.mouseleave + _C.ruler_area, __onTouchEnd);

      if(!isMobile) {
        $("body").on(_E.keydown).on(_E.keydown, function(e) {
          if(e.shiftKey) {
            owner.isShiftKey = true;
          }
        });
      
        $("body").on(_E.keyup).on(_E.keyup, function(e) {
          if(!e.shiftKey) {
            owner.isShiftKey = false;
          }
          else {
            // 아직 shift key가 눌려있음
          }
        });
      }

      function __onScaleStart(e) {
        owner.isScale = true;

        e.preventDefault();
        e.stopPropagation();
      }

      function __onScaleMove(e) {
        if(owner.isScale) {
          if(!e.originalEvent) return;
    
          let target = owner.$body;
    
          let pageX = e.pageX;
          let pageY = e.pageY;
    
          if(e.originalEvent.changedTouches) {
            pageX = e.originalEvent.changedTouches[0].clientX;
            pageY = e.originalEvent.changedTouches[0].clientY;
          }
    
          let moveX = (pageX - owner.$wrap.offset().left) * _M.zoom();
          let moveY = (pageY - owner.$wrap.offset().top) * _M.zoom();
    
          if(this.fullscreen) {
            moveX = pageX - owner.$wrap.offset().left;
            moveY = pageY - owner.$wrap.offset().top;
          }
    
          let itemX = (target.offset().left - owner.$wrap.offset().left) * _M.zoom();
          let itemY = (target.offset().top - owner.$wrap.offset().top) * _M.zoom();

          let d = _M.getDistance(_M.point(moveX, moveY), _M.point(itemX, itemY));
          if(owner.isShiftKey) d = Math.floor(d/scaleAdjust) * scaleAdjust;
          if(d < minScale) d = minScale;
          else if(d > maxScale) d = maxScale;

          const f = d/h0;
          const y = `${Math.round(f*(bottom-buttonGap))}px`;

          owner.$ruler.css({"transform": `scale(${f})`});
          owner.$btnScale.css({
            "left": `${0-Math.round(f*(w0/2+buttonGap))}px`,
            "top": y
          });
          owner.$btnRotate.css({
            "left": `${Math.round(f*(w0/2-buttonGap))}px`,
            "top": y
          });
          owner.$btnClose.css({"top": y});

          e.preventDefault();
          e.stopPropagation();
        }
      }

      function __onScaleEnd(e) {
        if(owner.isMoving && owner.isScale) {
          e.preventDefault();
          e.stopPropagation();
        }
    
        owner.isScale = false;
      }

      function __onRotateStart(e) {
        owner.isRotate = true;
        
        e.preventDefault();
        e.stopPropagation();
      }
    
      function __onRotateMove(e) {
        if(owner.isRotate) {
          if(!e.originalEvent) return;
    
          let target = owner.$body;
    
          let pageX = e.pageX;
          let pageY = e.pageY;
    
          if(e.originalEvent.changedTouches) {
            pageX = e.originalEvent.changedTouches[0].clientX;
            pageY = e.originalEvent.changedTouches[0].clientY;
          }
    
          let moveX = (pageX - owner.$wrap.offset().left) * _M.zoom();
          let moveY = (pageY - owner.$wrap.offset().top) * _M.zoom();
    
          if(this.fullscreen) {
            moveX = pageX - owner.$wrap.offset().left;
            moveY = pageY - owner.$wrap.offset().top;
          }
    
          let itemX = (target.offset().left - owner.$wrap.offset().left) * _M.zoom();
          let itemY = (target.offset().top - owner.$wrap.offset().top) * _M.zoom();
          let angle = _M.getAngle(_M.point(moveX, moveY), _M.point(itemX, itemY)) + rotateAdjust;
    
          if(owner.isShiftKey) angle = Math.round(angle/snapAngle) * snapAngle;
    
          owner.$box.css({"transform": `rotate(${angle}deg)`});
    
          e.preventDefault();
          e.stopPropagation();
        }
         
      }
    
      function __onRotateEnd(e) {
        if(owner.isMoving && owner.isRotate) {
          e.preventDefault();
          e.stopPropagation();
        }
    
        owner.isRotate = false;
      }
    
      function __onTouchStart(e) {
        let pageX = e.pageX;
        let pageY = e.pageY;
        let target = owner.$body;

        if(target.data(_A.lock)) return;
    
        owner.isMoving = true;
    
        if (e.originalEvent.changedTouches) {
          pageX = e.originalEvent.changedTouches[0].clientX;
          pageY = e.originalEvent.changedTouches[0].clientY;
        }

        owner.origin = {x: pageX, y: pageY};
    
        owner.startX = (target.offset().left - owner.$wrap.offset().left - pageX) * _M.zoom();
        owner.startY = (target.offset().top - owner.$wrap.offset().top - pageY) * _M.zoom();

        owner.$body.trigger(_E.select);
        setActive.call(owner, true);
    
        e.preventDefault();
        e.stopPropagation();
      }
    
      function __onTouchMove(e) {
        if(owner.isMoving && !owner.isScale && !owner.isRotate) {
          let pageX = e.pageX;
          let pageY = e.pageY;
          let target = owner.$body;
    
          if (e.originalEvent.changedTouches) {
            pageX = e.originalEvent.changedTouches[0].clientX;
            pageY = e.originalEvent.changedTouches[0].clientY;
          }
    
          let targetX = pageX * _M.zoom();
          let targetY = pageY * _M.zoom();

          if(owner.isShiftKey) {
            if(Math.abs(pageX - owner.origin.x) <= snapMove && Math.abs(pageY - owner.origin.y) > snapMove) targetX = owner.origin.x * _M.zoom();
            if(Math.abs(pageX - owner.origin.x) > snapMove && Math.abs(pageY - owner.origin.y) <= snapMove) targetY = owner.origin.y * _M.zoom();
          }
    
          target.css({
            "left": `${targetX + owner.startX}px`,
            "top": `${targetY + owner.startY}px`
          });
    
          e.preventDefault();
          e.stopPropagation();
        }
      }
    
      function __onTouchEnd(e) {
        if(owner.isMoving) {
          e.preventDefault();
          e.stopPropagation();
        }
    
        owner.isMoving = false;
      }
    }

    function getRuler(_w, _h, _src) {
      const $ruler = $(`<div class="${_C.x(_C.ruler)}"></div>`);
      const $img = $(`<img src="${_src}" width="${_w}px" height="${_h}px" />`);
      const $area = $(__svg());

      $ruler.css({
        "position": "absolute",
        "left": `${0}px`,
        "top": `${0}px`
      });
      
      $img.css({
        "position": "absolute",
        "left": `${0-(_w>>1)}px`,
        "top": `${bottom-_h}px`,
        "pointer-events": "none"
      });

      $area.css({
        "position": "absolute",
        "width": `${_w}px`,
        "height": `${_h}px`,
        "left": `${0-(_w>>1)}px`,
        "top": `${bottom-_h}px`
      });

      $("path", $area).css({
        "pointer-events": "auto",
        "cursor": "pointer"
      });

      $ruler.append($img);
      $ruler.append($area);

      return $ruler;

      function __svg(_w, _h) {
        let fill = "rgba(256,256,256,0)";
        return `<svg><path class="${_C.x(_C.ruler_area)}" d="M3.4,326.45C3.4,147.73,148.29,2.84,327.01,2.84s323.61,144.89,323.61,323.61H3.4z" fill="${fill}"/><rect class="${_C.x(_C.ruler_area)}" x="3.4" y="326.45" width="647.22" height="38.19" fill="${fill}"/></svg>`
      }
    }

    function destroy() {
      this.$body.remove();
    }

    function setActive(_b) {
      if(_b) {
        this.$body.addActive$();
        this.$btnRotate.show();
        this.$btnClose.show();
      }
      else {
        this.$body.removeActive$();
        this.$btnRotate.hide();
        this.$btnClose.hide();
      }
    }
    
    return Class.extend({
      init: function(_wrap, _src) {
        initModule.call(this, _wrap, _src);
      },
      destroy: destroy,
      getBody: function() {
        return this.$body;
      },
      setActive: setActive
    });
  })();

  // protractor2는 1개만 적용
  Protractor2 = function() {
    const _C = {
      _protractor: "tool-protractor2-content",
      protractor: ".protractor",
      box: ".box",
      angle: ".angle",
      text: ".text",
      inner: ".inner",
      outer: ".outer",
      sensor: ".sensor",
      btn_handle: ".btn-handle",
      btn_rotate: ".btn-rotate",
  
      id: function(_c) {
        return "#"+_c;
      },
      x: function(_key) {
        if (typeof _key !== "string") return _key;
        _key = String(_key).replace(/(^\s*)|(\s*$)/g, "");
        return String(_key).charAt(0) == "." ? _key.substring(1) : _key;
      },
    };

    const _M = $.extend({}, _root_M, {
      getClipFactor: function(_r, _t) {
        return Math.floor(70*(1-_t/_r));
      }
    });

    const _E = $.extend({}, _root_E, {
      movestart: "movestart",
      moveend: "moveend",
      rotatestart: "rotatestart",
      rotateend: "rotateend",
      handlestart: "handlestart",
      handleend: "handleend"
    });

    let _Config = {
      initAngle: -120,
      useShift: true,
      snapAngle: 5,
      enableResize: true,
      radius: 300,
      radiusMax: 400,
      radiusMin: 100,
      thick: 25,
      pointColor: "#ff8d85",
      buttonGap: 5,
      buttonWidth: 60,
      adjustBtnHandle: 90,
      adjustBtnRotate: 180,
      originPosition: { x: 960, y: 449 },
      isStroke: true,
      degree: "º",
      cssWrap: "body",
      eventWrap: window,
      fontName: "Pretendard-Bold"
    };


    // functions
    function getCSS(_btnHandle, _btnRotate, _polar) {
      const r = this.config.radius;
      const rx = this.config.radiusMax;
      const t = this.config.thick;
      // donut 비율
      const f = _M.getClipFactor(r, t);

      const name = _C._protractor + "-CSS";
      //const css = _M.css("#" + _C._protractor);
      const css = _M.css(_C.protractor);

      let code = `<style id='${name}' type='text/css'>\n`;
      code += css._(null, {
        "position": "absolute",
        "pointer-events": "none"
      });
      code += css._(css.join(_C.box), {
        "position": "absolute"
      });
      code += css._(css.join([_C.box, _C.angle]), {
        "position": "absolute",
        "left": "0px",
        "top": "0px",
      });
      code += css._(css.join([_C.box, _C.angle, "svg"]), {
        "position": "absolute",
        "width": r*2 + "px",
        "height": r*2 + "px",
        "left": (0-r) + "px",
        "top": (0-r) + "px",
        "transform": "rotate(90deg)",
      });

      if(this.config.isStroke) {
        code += css._(css.join([_C.box, _C.angle, "svg > path"]), {
          "position": "absolute",
          "width": r*2 + "px",
          "height": r*2 + "px",
          "fill": "none",
          "stroke-width": "4px",
          "stroke": "#aaa",
          "stroke-dasharray": "4 8",
          "stroke-linecap": "round",
        });
      }
      else {
        code += css._(css.join([_C.box, _C.angle, "svg > path"]), {
          "position": "absolute",
          "width": r*2 + "px",
          "height": r*2 + "px",
          "fill": _M.toRGB(this.config.pointColor, 0.5)
        });
      }
      
      code += css._(css.join([_C.box, _C.inner]), {
        "position": "absolute",
        "width": (r - t)*2 + "px",
        "height": (r - t)*2 + "px",
        "left": (t - r) + "px",
        "top": (t - r) + "px",
        "border-radius": "50%",
      });
      code += css._(css.join([_C.box, _C.outer]), {
        "position": "absolute",
        "width": r*2 + "px",
        "height": r*2 + "px",
        "left": (0-r) + "px",
        "top": (0-r) + "px",

        //"background-clip": "padding-box",
        "-webkit-mask-image": `radial-gradient(circle at center, transparent ${f}%, #000 ${f}%)`,
        "mask-image": `radial-gradient(circle at center, transparent ${f}%, #000 ${f}%)`,
        "border-radius": "50%",
        "background": `url(${_polar}) center`,
      });
      
      code += css._(css.join([_C.box, _C.text]), {
        "position": "absolute",
        "display": "none",
      });
      code += css._(css.join([_C.box, _C.text, "span"]), {
        "position": "absolute",
        "display" : "flex",
        "justify-content" : "center",
        "align-items" : "center",
        "text-align": "center",
        "left": "-40px",
        "top": "-20px",
        "width": "80px",
        "height": "40px",
        "font-family": this.config.fontName,
        "font-size": "32px",
        "border-radius": "10px",
        "background-color": "rgba(256, 256, 256, 0.8)"
      });

      code += css._(css.join([_C.box, _C.sensor]), {
        "position": "absolute",
        "left": "0px",
        "top": "0px",
      });
      code += css._(css.join([_C.box, _C.sensor, "svg"]), {
        "position": "absolute",
        "width": rx*2 + "px",
        "height": rx*2 + "px",
        "left": (0-rx) + "px",
        "top": (0-rx) + "px",
      });
      code += css._(css.join([_C.box, _C.sensor, "svg > circle"]), {
        "position": "absolute",
        "width": rx*2 + "px",
        "height": rx*2 + "px",
        "fill": "none",
        "stroke-width": (this.config.thick + 4) + "px",
        "stroke": _M.toRGB(this.config.pointColor, 0.5),
        "pointer-events": "auto",
        "cursor": "pointer"
      });

      code += css._(css.join([_C.box, _C.btn_handle]), {
        "position": "absolute",
        "left": "0px",
        "top": "0px",
        "margin": "0",
        "padding": "0",
        "border": "0",
        "cursor": "pointer"
      });
      code += css._(css.join([_C.box, _C.btn_handle, ".line"]), {
        "position": "absolute",
        "left": "-1px",
        "top": (0 - (this.config.radius + this.config.buttonWidth/2 + this.config.buttonGap)) + "px",
        "width": "2px",
        "height": (this.config.radius + this.config.buttonWidth/2 + this.config.buttonGap) + "px",
        "background-color": this.config.btnHandleColor != null ? this.config.btnHandleColor : this.config.pointColor
      });
      code += css._(css.join([_C.box, _C.btn_handle, ".btn"]), {
        "position": "absolute",
        "left": (0 - this.config.buttonWidth/2) + "px",
        "top": (0 - (this.config.radius + this.config.buttonWidth + this.config.buttonGap)) + "px",
        "width": this.config.buttonWidth + "px",
        "height": this.config.buttonWidth + "px",
        "background": `url(\"${_btnHandle}\") no-repeat center/contain`,
        "pointer-events": "auto"
      });

      code += css._(css.join([_C.box, _C.btn_rotate]), {
        "position": "absolute",
        "left": (this.config.radius + this.config.thick) + "px",
        "top": "0px",
        "margin": "0",
        "padding": "0",
        "border": "0",
        "cursor": "pointer"
      });
      code += css._(css.join([_C.box, _C.btn_rotate, ".line"]), {
        "position": "absolute",
        "left":(0 - this.config.buttonWidth) + "px",
        "top": "-1px",
        "width": (this.config.thick + this.config.buttonWidth/2) + "px",
        "height": "2px",
        "background-color": this.config.btnRotateColor != null ? this.config.btnRotateColor : this.config.pointColor
      });
      code += css._(css.join([_C.box, _C.btn_rotate, ".btn"]), {
        "position": "absolute",
        "left": (0 - this.config.buttonWidth/2) + "px",
        "top": (0 - this.config.buttonWidth/2) + "px",
        "width": this.config.buttonWidth + "px",
        "height": this.config.buttonWidth + "px",
        "background": `url(\"${_btnRotate}\") no-repeat center/contain`,
        "pointer-events": "auto"
      });

      code += "</style>";
  
      return code;
    };

    // fill을 이용한 pie path
    function getPie(_r, _a, _x, _y) {
      let r = _r;
      let a = (parseInt(_a) % 360) * Math.PI / 180;
      let large = a > Math.PI ? 1 : 0;
      let x = _x != null ? _x : r/2;
      let y = _y != null ? _y : r/2;
      let dx = _M.decimal(x + Math.sin(a) * r);
      let dy = _M.decimal(y - Math.cos(a) * r);

      return ["M", x, y, "L", x, (y-r), "A", r, [r, "0", large, "1", dx].join(", "), dy, "Z"].join(" ");
    };

    // stroke를 이용한 donut path
    function getDonut(_r, _cx, _cy, _deg) {
      let b = _M.getArc(_cx, _cy, _r, _deg);
      let e = _M.getArc(_cx, _cy, _r, 0);
      let large = _deg <= 180 ? 0 : 1;

      return ["M", _M.decimal(b.x), _M.decimal(b.y), "A", _r, _r, 0, large, 0, _M.decimal(e.x), _M.decimal(e.y)].join(" ");
    };

    function getBtnHandle(_color) {
      return utilx.R.moveImage(_color);
    };

    function getBtnRotate(_color) {
      return utilx.R.rotateImage(_color);
    };

    function _setAngle(_a, _isCW, _r, _isReset) {
      let owner = this;
      
      let angleOfBox = owner.$box.data("angle");
      if(angleOfBox == null) angleOfBox = 0;
      // box의 회전을 고려한 보정값
      let da = 0 - (this.config.adjustBtnHandle + angleOfBox) % 360;
      // angle: btnHandle의 각도
      let angle = _a + da;
      // snap 적용
      if(!_M.isMobile() && this.config.useShift) {
        angle = Math.round(angle/this.config.snapAngle) * this.config.snapAngle;
      }
      else if(this.config.snapAngle > 0) {
        angle = Math.round(angle/this.config.snapAngle) * this.config.snapAngle;
      }

      // r: 적용할 반경
      let r = _r != null ? _r : this.config.radius;
      if(r > this.config.radiusMax) r = this.config.radiusMax;
      if(r < this.config.radiusMin) r = this.config.radiusMin;

      // 크기 반영
      if(this.config.enableResize || _isReset) {
        let g = this.config.buttonGap;  // 버튼과 각도기 사이의 갭
        let h = Math.round(this.config.buttonWidth/2); // 버튼 크기의 절반
        let t = this.config.thick;
        let f = _M.getClipFactor(r, t);

        $("circle", owner.$sensor).attr({"r": r - this.config.thick/2 - 3});
        $(".btn", owner.$btnHandle).css({top: (0 - (r + h*2 + g)) + "px"});
        $(".line", owner.$btnHandle).css({
          top: (0 - (r + h + g)) + "px",
          height: (r + h + g) + "px"
        });
        
        owner.$btnRotate.css({left: (r + h + g) + "px"});
        owner.$outer.css({
          "width": r*2 + "px",
          "height": r*2 + "px",
          "left": (0-r) + "px",
          "top": (0-r) + "px",
          "-webkit-mask-image": "radial-gradient(circle at center, transparent " + f +"%, #000 " + f +"%)",
          "mask-image": "radial-gradient(circle at center, transparent " + f +"%, #000 " + f +"%)"
        });
        owner.$inner.css({
          "width": (r - t)*2 + "px",
          "height": (r - t)*2 + "px",
          "left": (t - r) + "px",
          "top": (t - r) + "px"
        });
      }

      // 각도 반영, 복합 반영
      // angle2: angle을 local 상태로 정리
      let angle2 = Math.round(360 + 270 + angle) % 360;

      if(_isCW != null) {
        owner.isClockwise = _isCW;
      }
      else {
        if(Math.abs(angle2 - owner.oldAngle) > 180) owner.isClockwise = owner.oldAngle > 180;
      }

      // angle3: 각도를 표시할 부분에 사용할 각도
      let angle3 = owner.isClockwise ? angle2 : 360 - angle2;
      $("svg", owner.$angle).css({"transform": "rotate(" + (owner.isClockwise ? 90 : (360 + 90 + angle2) % 360) + "deg)"});

      if(owner.oldAngle != angle2) owner.oldAngle = angle2;

      let p = _M.getPointByAngle(angle2/2 + (owner.isClockwise ? 90 : -90), r*2/3, {x:0, y:0});
      owner.$text.css({"left": p.x, "top": p.y, "display": "block"});
      $("span", owner.$text).text(angle3 + this.config.degree);

      if(this.config.isStroke) {
        // donut
        $("path", owner.$angle).attr({ 
          "d": getDonut.call(owner, r/2, this.config.radius, this.config.radius, angle3)
        });
      }
      else {
        // pie
        $("path", owner.$angle).attr({
          "d": getPie.call(owner, r/2, angle3, this.config.radius, this.config.radius)
        });
      }

      owner.$btnHandle.css({"transform": "rotate(" + angle + "deg)"});
    };


    return Class.extend({
      init: function(_$wrap, _config) {
        let owner = this;
  
        owner.isLoaded = true;
    
        let origin = _Config.originPosition;
        let hasCSS = false;
        let cssWrap = "body";
        let imgSrc = "./comm/img/rulerboard/polar.png";
        let btnHandle = getBtnHandle.call(owner, _Config.pointColor);
        let btnRotate = getBtnRotate.call(owner, _Config.pointColor);
  
        if(_config != null) {
          if(_config.origin != null) origin = _config.origin;
          if(_config.imgSrc != null) imgSrc = _config.imgSrc;
          if(_config.hasCSS != null) hasCSS = _config.hasCSS;
          if(_config.cssWrap != null) cssWrap = _config.cssWrap;
  
          if(_config.btnHandle != null) {
            if(_M.isColor(_config.btnHandle)) {
              _Config.btnHandleColor = _config.btnHandle;
              btnHandle = getBtnHandle.call(owner, _config.btnHandle);
            }
            else {
              btnHandle = _config.btnHandle;
            }
          }
          
          if(_config.btnRotate != null) {
            if(_M.isColor(_config.btnRotate)) {
              _Config.btnRotateColor = _config.btnRotate;
              btnRotate = getBtnRotate.call(owner, _config.btnRotate);
            }
            else {
              btnRotate = _config.btnRotate;
            }
          }
  
          let o = {};
          for(let k in _config) {
            if(
              k != "origin" &&
              k != "imgSrc" &&
              k != "hasCSS" &&
              k != "cssWrap" &&
              k != "btnHandle" &&
              k != "btnRotate"
            ) o[k] = _config[k];
          }
          
          owner.config = $.extend({}, _Config, o);
        }
        
        owner.originPosition = origin;
  
        owner.$wrap = _$wrap;
        owner.$wrap.append(__getCode());
        owner.$body = $(_C.protractor, owner.$wrap);
        //owner.$body = $("#" + _C._protractor);
  
        owner.$box = $(_C.box, owner.$wrap);
        owner.$angle = $(_C.angle, owner.$wrap);
        owner.$text = $(_C.text, owner.$wrap);
        owner.$inner = $(_C.inner, owner.$wrap);
        owner.$outer = $(_C.outer, owner.$wrap);
        owner.$sensor = $(_C.sensor, owner.$wrap);
        owner.$btnHandle = $(_C.btn_handle, owner.$wrap);
        owner.$btnRotate = $(_C.btn_rotate, owner.$wrap);
  
        owner.isMoving = false;
        owner.isHandle = false;
        owner.isRotate = false;
  
        let startX = 0;
        let startY = 0;
    
        // do method
        this.reset();
  
        // event handler
        owner.$sensor.on(_E.touchstart, __onTouchStart);
        owner.$btnHandle.on(_E.touchstart, __onHandleStart);
        owner.$btnRotate.on(_E.touchstart, __onRotateStart);
  
        const $base = $(owner.config.eventWrap || window);
        $base.on(_E.touchmove + _C.btn_rotate, __onRotateMove);
        $base.on(_E.touchend + _C.btn_rotate, __onRotateEnd);
        $base.on(_E.mouseleave + _C.btn_rotate, __onRotateEnd);
  
        $base.on(_E.touchmove + _C.btn_handle, __onHandleMove);
        $base.on(_E.touchend + _C.btn_handle, __onHandleEnd);
        $base.on(_E.mouseleave + _C.btn_handle, __onHandleEnd);
        
        $base.on(_E.touchmove + _C.protractor, __onTouchMove);
        $base.on(_E.touchend + _C.protractor, __onTouchEnd);
        $base.on(_E.mouseleave + _C.protractor, __onTouchEnd);
  
        if(!_M.isMobile() && owner.config.useShift) {
          $("body").on(_E.keydown, function(e) {
            if(e.shiftKey) {
              owner.isShiftKey = true;
            }
          });
      
          $("body").on(_E.keyup, function(e) {
            if(!e.shiftKey) {
              owner.isShiftKey = false;
            }
            else {
              // 아직 shift key가 눌려있음
            }
          });
        }
  
        // add CSS
        if(!(hasCSS || utilx.exist$($(`#${_C._protractor}-CSS`, cssWrap)))) $(cssWrap).append(getCSS.call(owner, btnHandle, btnRotate, imgSrc));
  
  
        /*** event handler ***/
        function __onRotateStart(e) {
          owner.isRotate = true;
    
          e.preventDefault();
          e.stopPropagation();
  
          owner.$wrap.trigger(_E.rotatestart);
        }
  
        function __onRotateMove(e) {
          if(owner.isRotate) {
            if(!e.originalEvent) return;
    
            let target = owner.$body;
            let da = owner.config.adjustBtnRotate;
    
            let pageX = e.pageX;
            let pageY = e.pageY;
    
            if(e.originalEvent.changedTouches) {
              pageX = e.originalEvent.changedTouches[0].clientX;
              pageY = e.originalEvent.changedTouches[0].clientY;
            }
    
            let moveX = (pageX - owner.$wrap.offset().left) * utilx.dtZoom();
            let moveY = (pageY - owner.$wrap.offset().top) * utilx.dtZoom();
    
            if(this.fullscreen) {
              moveX = pageX - owner.$wrap.offset().left;
              moveY = pageY - owner.$wrap.offset().top;
            }
    
            let itemX = (target.offset().left - owner.$wrap.offset().left) * utilx.dtZoom();
            let itemY = (target.offset().top - owner.$wrap.offset().top) * utilx.dtZoom();
            let angle = _M.getAngle(_M.point(moveX, moveY), _M.point(itemX, itemY)) + da;
  
            if(owner.isShiftKey) angle = Math.round(angle/owner.config.snapAngle) * owner.config.snapAngle;
    
            // 각도 반영
            owner.$box.data("angle", angle);
            owner.$box.css({"transform": `rotate(${angle}deg)`});
            owner.$text.css({"transform": `rotate(${0 - angle}deg)`});
    
            e.preventDefault();
            e.stopPropagation();
          }
          
        }
    
        function __onRotateEnd(e) {
          if(owner.isMoving && (owner.isHandle || owner.isRotate)) {
            e.preventDefault();
            e.stopPropagation();
  
            owner.$wrap.trigger(_E.rotateend);
          }
    
          owner.isRotate = false;
        }
  
        function __onHandleStart(e) {
          owner.isHandle = true;
  
          e.preventDefault();
          e.stopPropagation();
  
          owner.$wrap.trigger(_E.handlestart);
        }
        
        function __onHandleMove(e) {
          if(owner.isHandle) {
            if(!e.originalEvent) return;
  
            let target = owner.$btnHandle;
            let pageX = e.pageX;
            let pageY = e.pageY;
    
            if(e.originalEvent.changedTouches) {
              pageX = e.originalEvent.changedTouches[0].clientX;
              pageY = e.originalEvent.changedTouches[0].clientY;
            }
    
            let moveX = (pageX - owner.$wrap.offset().left) * utilx.dtZoom();
            let moveY = (pageY - owner.$wrap.offset().top) * utilx.dtZoom();
    
            if(this.fullscreen) {
              moveX = pageX - owner.$wrap.offset().left;
              moveY = pageY - owner.$wrap.offset().top;
            }
  
            let itemX = (target.offset().left - owner.$wrap.offset().left) * utilx.dtZoom();
            let itemY = (target.offset().top - owner.$wrap.offset().top) * utilx.dtZoom();
  
            let angle = _M.getAngle(_M.point(moveX, moveY), _M.point(itemX, itemY));
            let radius = _M.getDistance(_M.point(moveX, moveY), _M.point(itemX, itemY)) - (owner.config.buttonGap + owner.config.buttonWidth/2);
  
            _setAngle.call(owner, angle, null, radius);
  
            e.preventDefault();
            e.stopPropagation();
          }
  
        }
  
        function __onHandleEnd(e) {
          if(owner.isMoving && owner.isHandle) {
            e.preventDefault();
            e.stopPropagation();
  
            owner.$wrap.trigger(_E.handleend);
          }
    
          owner.isHandle = false;
        }
    
        function __onTouchStart(e) {
          let pageX = e.pageX;
          let pageY = e.pageY;
          let target = owner.$body;
    
          owner.isMoving = true;
    
          if (e.originalEvent.changedTouches) {
            pageX = e.originalEvent.changedTouches[0].clientX;
            pageY = e.originalEvent.changedTouches[0].clientY;
          }
    
          startX = (target.offset().left - owner.$wrap.offset().left - pageX) * utilx.dtZoom();
          startY = (target.offset().top - owner.$wrap.offset().top - pageY) * utilx.dtZoom();
    
          e.preventDefault();
          e.stopPropagation();
  
          owner.$wrap.trigger(_E.movestart);
        }
    
        function __onTouchMove(e) {
          if(owner.isMoving && !(owner.isRotate || owner.isHandle)) {
            let pageX = e.pageX;
            let pageY = e.pageY;
            let target = owner.$body;
    
            if (e.originalEvent.changedTouches) {
              pageX = e.originalEvent.changedTouches[0].clientX;
              pageY = e.originalEvent.changedTouches[0].clientY;
            }
    
            let targetX = pageX * utilx.dtZoom();
            let targetY = pageY * utilx.dtZoom();
    
            TweenMax.set(target, { x: targetX + startX, y: targetY + startY });
    
            e.preventDefault();
            e.stopPropagation();
          }
        }
    
        function __onTouchEnd(e) {
          if(owner.isMoving) {
            e.preventDefault();
            e.stopPropagation();
  
            owner.$wrap.trigger(_E.moveend);
          }
    
          owner.isMoving = false;
        }
  
        function __getCode() {
          let r1 = owner.config.radiusMax;
          let r2 = owner.config.radiusMax*2;
          let color0 = "#999";
          let color1 = owner.config.btnRotateColor != null ? owner.config.btnRotateColor : owner.config.pointColor;
  
          //let c = `<div class="${_C.x(_C.protractor)}" id="${_C._protractor}">`;
          let c = `<div class="${_C.x(_C.protractor)}">`;
          c += `<div class="${_C.x(_C.box)}">`;
  
          // .inner (= $inner)
          c += `<div class="${_C.x(_C.inner)}">`;
          c += `<svg viewBox="0 0 ${r2} ${r2}">`;
          c += `<line x1="0px" y1="${r1}px" x2="${r1}px" y2="${r1}px" style="width: ${r2}px; height: ${r2}px; stroke: ${color0};" stroke-dasharray="0 7" stroke-linecap="round" stroke-width="2" />`;
          c += `<line x1="${r1}px" y1="0px" x2="${r1}px" y2="${r2}px" style="width: ${r2}px; height: ${r2}px; stroke: ${color0};" stroke-dasharray="0 7" stroke-linecap="round" stroke-width="2" />`;
          c += `<line x1="${r1}px" y1="${r1}px" x2="${r2}px" y2="${r1}px" style="width: ${r2}px; height: ${r2}px; stroke: ${color1}; stroke-width: 2; vector-effect: non-scaling-stroke;" />`;
          c += '</svg>';
          c += '</div>';
  
          // .angle (= $angle)
          c += `<div class="${_C.x(_C.angle)}">`;
          c += `<svg viewBox="0 0 ${owner.config.radius*2} ${(owner.config.radius*2)}">`;
          c += '<path />';
          c += '</svg>';
          c += '</div>';
  
          // .sensor (= $sensor)
          c += `<div class="${_C.x(_C.sensor)}">`;
          c += `<svg viewBox="0 0 ${owner.config.radiusMax*2} ${owner.config.radiusMax*2}">`;
          c += `<circle cx="${owner.config.radiusMax}" cy="${owner.config.radiusMax}" r="${owner.config.radiusMax - owner.config.thick * 2}" />`;
          c += '</svg>';
          c += '</div>';
  
          // .outer (= $outer)
          c += `<div class="${_C.x(_C.outer)}"></div>`;
  
          // .text (= $text)
          c += `<div class="${_C.x(_C.text)}"><span></span></div>`;
  
          // button, line
          c += `<div class="${_C.x(_C.btn_rotate)}"><div class="line"></div><div class="btn"></div></div>`;
          c += `<div class="${_C.x(_C.btn_handle)}"><div class="line"></div><div class="btn"></div></div>`;
  
          c += '</div>';  // .box (= $box)
          c += '</div>';  // .protractor (= $body)
  
          return c;
        }
      },
      reset: function() {
        let owner = this;
    
        owner.isMoving = false;
        owner.isHandle = false;
        owner.isRotate = false;
  
        // $body
        owner.$box.css({"transform": "rotate(0)"});
        owner.$box.data("angle", 0);
        TweenMax.set(owner.$body, owner.originPosition);
  
        // reset handle
        owner.$text.css({"transform": "rotate(0)"});
  
        // 120도
        _setAngle.call(owner, owner.config.adjustBtnRotate + owner.config.initAngle, owner.config.initAngle >= 0, owner.config.radius, true);
      },
      isShow: function() {
        return utilx.exist$(this.$wrap) ? this.$wrap.is(':visible') : false;
      },
      show: function() {
        if(utilx.exist$(this.$wrap)) this.$wrap.show();
      },
      hide: function() {
        if(utilx.exist$(this.$wrap)) this.$wrap.hide();
      },
      // .btn-handle에 의해 각도 및 길이 반영
      setAngle: function(_a, _isCW, _r) {
        _setAngle.call(this, (_a % 360) + owner.config.adjustBtnRotate, _r, _isCW);
      },
      setActive: function(_b) {
        if(utilx.exist$($("circle", this.$sensor))) $("circle", owner.$sensor).css("pointer-events", _b ? "auto" : "none");
        if(utilx.exist$($(".btn", owner.$btnHandle))) $(".btn", owner.$btnHandle).css("pointer-events", _b ? "auto" : "none");
        if(utilx.exist$($(".btn", owner.$btnRotate))) $(".btn", owner.$btnRotate).css("pointer-events", _b ? "auto" : "none");
      },
    });
  }();

  // Compass는 1개만 적용
  Compass = function() {
    const _C = {
      _compass: "tool-compass-content",
      compass: ".compass",
      box: ".box",
      inner: ".inner",
      outer: ".outer",
      sensor: ".sensor",
      ani: ".ani",
      canvas: ".canvas",
      pencil: ".pencil",
      btn_handle: ".btn-handle",
      btn_draw: ".btn-draw",

      id: function(_c) {
        return "#"+_c;
      },
      x: function(_key) {
        if (typeof _key !== "string") return _key;
        _key = String(_key).replace(/(^\s*)|(\s*$)/g, "");
        return String(_key).charAt(0) == "." ? _key.substring(1) : _key;
      }
    };

    const _M = _root_M;
    const _E = $.extend({}, _root_E, {
      movestart: "movestart",
      moveend: "moveend",
      handlestart: "handlestart",
      handleend: "handleend",
      draw: "draw"
    });

    let _Config = {
      initAngle: 90,
      useShift: true,
      snapAngle: 5,
      enableResize: true,
      radius: 300,
      radiusMax: 400,
      radiusMin: 100,
      radiusSensor: 50,
      sensorThick: 20,
      thick: 4,
      pointColor: "#ff8d85",
      circleColor: "#f00",
      circleThick: 2,
      buttonGap: 5,
      buttonWidth: 60,
      adjustBtnHandle: 180,
      adjustBtnDraw: -8,
      originPosition: { x: 960, y: 449 },
      cssWrap: "body",
      useAni: true,
      useRuler: false,
      rulerWidth: 440,
      rulerHeight: 76
    };


    // functions
    function drawAni() {
      const owner = this;

      const r = Math.round(this.$outer.width());
      let x = r/2;
      let y = r/2;
      let t = this.config.circleThick*utilx.dtZoom();
      let c = this.config.circleColor;
      let w = r + t/2;
      let alpha = 0.5;
      let a0 = (this.$btnHandle.data("angle") || 0) - owner.config.initAngle + 90;
      let $p = this.$ani.find(_C.pencil);

      // ani 초기화
      const code = `<svg width="${w}px" height="${w}" xmins="http://www.w3.org/2000/svg"><circle cx="${x}px" cy="${y}px" r="${r/2}px" stroke="${c}" stroke-width="${t}px" fill="none" /></svg>`;

      this.isLock = true;

      this.$outer.css({"opacity": alpha});
      this.$sensor.css({"opacity": alpha});
      this.$btnDraw.css({"opacity": alpha});
      this.$btnHandle.css({"opacity": alpha});

      this.$ani.show();
      this.$ani.find(_C.canvas).empty();
      this.$ani.find(_C.canvas).append(code);

      this.$ani.find("svg").css({
        left: `${0-w/2}px`,
        top: `${0-w/2}px`,
        transform: `rotate(${a0}deg)`
      });
      
      if(utilx.exist$($p)) {
        $p.css({transform: `rotate(${a0}deg)`});
        if(utilx.exist$($p.children())) {
          $p.children().css({
            left: `${w/2}px`,
            top: `0px`,
            transform: `rotate(${0-a0}deg)`
          });
        }
      }

      const $o = this.$ani.find("circle");
      $o.css({
        "strokeDashoffset": (Math.PI * r) * 0.99,
        "strokeDasharray": Math.PI * r,
        "stroke-linecap": "round"
      });

      // ani
      let a = 0;
      let da = 30;
      let intervarID = setInterval(function() {
        // finish
        if(a>=360) {
          clearInterval(intervarID);
          owner.isLock = false;

          owner.$ani.hide();
          owner.$outer.css({"opacity": 1});
          owner.$sensor.css({"opacity": 1});
          owner.$btnDraw.css({"opacity": 1});
          owner.$btnHandle.css({"opacity": 1});

          drawCircle.call(owner);
        }

        $o.css({"strokeDashoffset": (Math.PI * r) * (1 - (a+=da)/360)});
        $p.css({"transform": `rotate(${a0 + a}deg)`});
        $p.children().css({"transform": `rotate(${0 - (a0 + a)}deg)`});
      }, 100);
    }

    function drawCircle() {
      const r = this.$outer.width()>>1;
      const t = this.config.circleThick;
      this.$wrap.trigger(_E.draw, {
        x: (this.$body.position().left) * utilx.dtZoom() - r - t/2,
        y: (this.$body.position().top) * utilx.dtZoom() - r - t/2,
        radius: r
      });
    };

    function getCSS(_btnHandle, _btnDraw, _ruler) {
      const owner = this;

      const r = owner.config.radius;
      const rx = owner.config.radiusMax;
      const rxs = owner.config.radiusMax + owner.config.sensorThick;
      const rs = owner.config.radiusSensor;
      const name = _C._compass + "-CSS";
      const css = _M.css(_C.compass);

      const t = 2;  // line 두께
      const w = owner.config.rulerWidth;  // 자 이미지 width
      const h = owner.config.rulerHeight; // 자 이미지 height

      let code = `<style id='${name}' type='text/css'>\n`;
      code += css._(null, {
        "position": "absolute",
        "pointer-events": "none"
      });
      code += css._(css.join(_C.box), {
        "position": "absolute"
      });

      code += css._(css.join([_C.box, _C.inner]), {
        "position": "absolute",
        "width": r*2 + "px",
        "height": r*2 + "px",
        "left": (0-r) + "px",
        "top": (0-r) + "px",
        "border-radius": "50%",
      });

      code += css._(css.join([_C.box, _C.outer]), {
        "position": "absolute",
        "width": r*2 + "px",
        "height": r*2 + "px",
        "left": (0-r) + "px",
        "top": (0-r) + "px",
        "border": `${owner.config.thick}px dashed ${owner.config.pointColor}`,
        "border-radius": "50%",
      });

      code += css._(css.join([_C.box, _C.sensor]), {
        "position": "absolute",
        "left": "0px",
        "top": "0px",
      });
      code += css._(css.join([_C.box, _C.sensor, "svg"]), {
        "position": "absolute",
        "width": rxs*2 + "px",
        "height": rxs*2 + "px",
        "left": (0-rxs) + "px",
        "top": (0-rxs) + "px",
      });
      code += css._(css.join([_C.box, _C.sensor, "svg > circle.core"]), {
        "position": "absolute",
        "width": rs*2 + "px",
        "height": rs*2 + "px",
        "fill": _M.toRGB(owner.config.pointColor, 0.5),
        "pointer-events": "auto",
        "cursor": "pointer"
      });
      code += css._(css.join([_C.box, _C.sensor, "svg > circle.edge"]), {
        "position": "absolute",
        "width": rx*2 + "px",
        "height": rx*2 + "px",
        "fill": "none",
        "stroke-width": owner.config.sensorThick + "px",
        "stroke": _M.toRGB(owner.config.pointColor, 0.3),
        "pointer-events": "auto",
        "cursor": "pointer"
      });

      code += css._(css.join([_C.box, _C.ani]), {
        "position": "absolute",
        "display": "none",
        "left": 0 + "px",
        "top": 0 + "px"
      });
      code += css._(css.join([_C.box, _C.ani, ".canvas"]), {
        "position": "absolute"
      });
      code += css._(css.join([_C.box, _C.ani, "svg"]), {
        "position": "absolute"
      });

      code += css._(css.join([_C.box, _C.ani, _C.pencil]), {
        "position": "absolute",
        "padding": 0,
        "margin": 0
      });
      code += css._(css.join([_C.box, _C.ani, _C.pencil, "div"]), {
        "position": "absolute",
        "padding": 0,
        "margin": 0
      });
      code += css._(css.join([_C.box, _C.ani, _C.pencil, "img"]), {
        "position": "absolute",
        "padding": 0,
        "margin": 0
      });

      code += css._(css.join([_C.box, _C.btn_handle]), {
        "position": "absolute",
        "left": "0px",
        "top": "0px",
        "margin": "0",
        "padding": "0",
        "border": "0",
        "cursor": "pointer"
      });

      // .btn-handler .line
      code += css._(css.join([_C.box, _C.btn_handle, ".line"]), {
        "position": "absolute",
        "left": "0px",
        "top": (0-t/2)+"px",
        "width": (owner.config.radius + owner.config.buttonWidth/2 + owner.config.buttonGap) + "px",
        "height": t+"px",
        "background-color": owner.config.btnHandleColor
      });

      code += css._(css.join([_C.box, _C.btn_handle, ".line.ruler"]), {
        "top": `${parseInt(0-h/2)}px`,
        "width": `${w}px`,
        "height": `${h}px`,
        "background": `url(${_ruler}) 0 0 no-repeat`,
        "background-color": "transparent"
      });

      code += css._(css.join([_C.box, _C.btn_handle, ".btn"]), {
        "position": "absolute",
        "left": (0 + (owner.config.radius + owner.config.buttonWidth + owner.config.buttonGap)) + "px",
        "top": (0 - owner.config.buttonWidth/2) + "px",
        "width": owner.config.buttonWidth + "px",
        "height": owner.config.buttonWidth + "px",
        "background": `url(\"${_btnHandle}\") no-repeat center/contain`,
        "pointer-events": "auto"
      });
      code += css._(css.join([_C.box, _C.btn_handle, _C.btn_draw]), {
        "position": "absolute",
        "left": (owner.config.radius + owner.config.buttonWidth + owner.config.buttonGap) + "px",
        "top": (0 - owner.config.buttonWidth/2 + owner.config.buttonWidth + owner.config.buttonGap) + "px",
        "width": owner.config.buttonWidth + "px",
        "height": owner.config.buttonWidth + "px",
        "background": `url(\"${_btnDraw}\") no-repeat center/contain`,
        "pointer-events": "auto"
      });

      code += "</style>";
  
      return code;

    };

    function getBtnHandle(_color) {
      return utilx.R.moveImage(_color);
    };

    function getBtnDraw(_color) {
      return utilx.R.rotateImage(_color);
    };
    
    function _setAngle(_a, _isCW, _r, _isReset) {
      let owner = this;
      
      let angleOfBox = 0;
      // box의 회전을 고려한 보정값
      let da = 0 - (owner.config.adjustBtnHandle + angleOfBox) % 360;
      // angle: btnHandle의 각도
      let angle = _a + da;
      // snap 적용
      if(owner.config.useShift) {
        if(owner.config.snapAngle > 0 && (_M.isMobile() || owner.isShiftKey)) {
          angle = Math.round(angle/owner.config.snapAngle) * owner.config.snapAngle;
        }
      }

      // r: 적용할 반경
      let r = _r != null ? _r : owner.config.radius;
      if(r > owner.config.radiusMax) r = owner.config.radiusMax;
      if(r < owner.config.radiusMin) r = owner.config.radiusMin;

      // 크기 반영
      if(owner.config.enableResize || _isReset) {
        let g = owner.config.buttonGap;  // 버튼과 각도기 사이의 갭

        $("circle.edge", owner.$sensor).attr({"r": r - owner.config.thick/2});

        $(".btn", owner.$btnHandle).css({left: (r + g) + "px"});
        if(owner.config.useRuler) {
          const rh = owner.config.rulerHeight || r;
          $(".line", owner.$btnHandle).css({
            width: (r) + "px"
          });
        }
        else {
          $(".line", owner.$btnHandle).css({
            //top: (0 - (r + h + g)) + "px",
            width: (r + g) + "px"
          });
        }

        owner.$btnDraw.css({left: (r + g) + "px"});

        owner.$outer.css({
          "width": r*2 + "px",
          "height": r*2 + "px",
          "left": (0-r) + "px",
          "top": (0-r) + "px"
        });
        owner.$inner.css({
          "width": r*2 + "px",
          "height": r*2 + "px",
          "left": (0-r) + "px",
          "top": (0-r) + "px"
        });
      }

      owner.$btnHandle.css({"transform": "rotate(" + angle + "deg)"});
      owner.$btnHandle.data("angle", angle);
    };

    return Class.extend({
      init: function(_$wrap, _config) {
        const owner = this;
  
        let origin = _Config.originPosition;
        let hasCSS = false;
        let cssWrap = "body";
        let rulerSrc = "./comm/img/rulerboard/compassRuler.png";
        let pencilSrc = "./comm/img/rulerboard/compassPencil.png";
        let btnHandle = getBtnHandle.call(owner, _Config.pointColor);
        let btnDraw = getBtnDraw.call(owner, _Config.pointColor);
  
        if(_config != null) {
          if(_config.origin != null) origin = _config.origin;
          if(_config.rulerSrc != null) rulerSrc = _config.rulerSrc;
          if(_config.pencilSrc != null) pencilSrc = _config.pencilSrc;
          if(_config.hasCSS != null) hasCSS = _config.hasCSS;
          if(_config.cssWrap != null) cssWrap = _config.cssWrap;
  
          if(_config.btnHandle != null) {
            if(_M.isColor(_config.btnHandle)) {
              _config.btnHandleColor = _config.btnHandle;
              btnHandle = getBtnHandle.call(owner, _config.btnHandle);
            }
            else {
              btnHandle = _config.btnHandle;
            }
          }

          if(_config.btnDraw != null) {
            if(_M.isColor(_config.btnDraw)) {
              btnDraw = getBtnDraw.call(owner, _config.btnDraw);
            }
            else {
              btnDraw = _config.btnDraw;
            }
          }
  
          let o = {};
          for(let k in _config) {
            if(
              k != "origin" &&
              k != "rulerSrc" &&
              k != "pencilSrc" &&
              k != "hasCSS" &&
              k != "cssWrap" &&
              k != "btnHandle" &&
              k != "btnDraw"
            ) o[k] = _config[k];
          }
          
          owner.config = $.extend({}, _Config, o);
        }
        else {
          owner.config = _Config;
        }

        owner.originPosition = origin;
  
        owner.$wrap = _$wrap;
        owner.$wrap.append(__getCode());
        owner.$body = $(_C.compass, owner.$wrap);
  
        owner.$box = $(_C.box, owner.$wrap);
        owner.$inner = $(_C.inner, owner.$wrap);
        owner.$outer = $(_C.outer, owner.$wrap);
        owner.$sensor = $(_C.sensor, owner.$wrap);
        owner.$ani = $(_C.ani, owner.$wrap);
        owner.$pencil = $(_C.pencil, owner.$wrap);
        owner.$btnHandle = $(_C.btn_handle, owner.$wrap);
        owner.$btnDraw = $(_C.btn_draw, owner.$wrap);

        owner.isLoaded = true;
        owner.isMoving = false;
        owner.isHandle = false;
        owner.isLock = false;
  
        let startX = 0;
        let startY = 0;
    
        // do method
        owner.reset();
  
        // event handler
        owner.$sensor.on(_E.touchstart, __onTouchStart);
        owner.$btnHandle.on(_E.touchstart, __onHandleStart);
        owner.$btnDraw.on(_E.click, __onDrawClick);

        const $base = $(owner.config.eventWrap || window);
        $base.on(_E.touchmove + _C.btn_handle, __onHandleMove);
        $base.on(_E.touchend + _C.btn_handle, __onHandleEnd);
        $base.on(_E.mouseleave + _C.btn_handle, __onHandleEnd);
        
        $base.on(_E.touchmove + _C.compass, __onTouchMove);
        $base.on(_E.touchend + _C.compass, __onTouchEnd);
        $base.on(_E.mouseleave + _C.compass, __onTouchEnd);

        if(!_M.isMobile() && owner.config.useShift) {
          $("body").on(_E.keydown, function(e) {
            if(e.shiftKey) {
              owner.isShiftKey = true;
            }
          });
      
          $("body").on(_E.keyup, function(e) {
            if(!e.shiftKey) {
              owner.isShiftKey = false;
            }
            else {
              // 아직 shift key가 눌려있음
            }
          });
        }

        // pencil
        const pencil = new Image();
        pencil.src = pencilSrc;
        $(pencil).on("load", function(e) {
          owner.$ani.find(_C.pencil).append(`<div></div>`);
          owner.$ani.find(_C.pencil).children().append(pencil);
          $(pencil).css("top", 0-this.height);

          owner.config.pencilWidth = this.width;
        });

        // load image to get width and height
        if(owner.config.useRuler && rulerSrc != null) {
          const img = new Image();
          img.src = rulerSrc;
          $(img).on("load", function(e) {
            owner.config.rulerWidth = this.width;
            owner.config.rulerHeight = this.height;
            __addCSS();
          });
        }
        else {
          __addCSS();
        }
        
  
        /*** event handler ***/
        function __onDrawClick(e) {
          if(owner.isLock) return;
          owner.config.useAni ? drawAni.call(owner) : drawCircle.call(owner);
        }

        function __onHandleStart(e) {
          if(owner.isLock) return;
          
          owner.isHandle = true;

          e.preventDefault();
          e.stopPropagation();

          owner.$wrap.trigger(_E.handlestart);
        }
        
        function __onHandleMove(e) {
          if(owner.isHandle) {
            if(!e.originalEvent) return;

            let target = owner.$btnHandle;
            let pageX = e.pageX;
            let pageY = e.pageY;
    
            if(e.originalEvent.changedTouches) {
              pageX = e.originalEvent.changedTouches[0].clientX;
              pageY = e.originalEvent.changedTouches[0].clientY;
            }
    
            let moveX = (pageX - owner.$wrap.offset().left) * utilx.dtZoom();
            let moveY = (pageY - owner.$wrap.offset().top) * utilx.dtZoom();
    
            if(this.fullscreen) {
              moveX = pageX - owner.$wrap.offset().left;
              moveY = pageY - owner.$wrap.offset().top;
            }

            let itemX = (target.offset().left - owner.$wrap.offset().left) * utilx.dtZoom();
            let itemY = (target.offset().top - owner.$wrap.offset().top) * utilx.dtZoom();

            let angle = _M.getAngle(_M.point(moveX, moveY), _M.point(itemX, itemY));
            let radius = _M.getDistance(_M.point(moveX, moveY), _M.point(itemX, itemY)) - (owner.config.buttonGap + owner.config.buttonWidth/2);

            _setAngle.call(owner, angle, null, radius);

            e.preventDefault();
            e.stopPropagation();
          }

        }

        function __onHandleEnd(e) {
          if(owner.isMoving && owner.isHandle) {
            e.preventDefault();
            e.stopPropagation();

            owner.$wrap.trigger(_E.handleend);
          }
    
          owner.isHandle = false;
        }
    
        function __onTouchStart(e) {
          if(owner.isLock) return;

          let pageX = e.pageX;
          let pageY = e.pageY;
          let target = owner.$body;
    
          owner.isMoving = true;
    
          if (e.originalEvent.changedTouches) {
            pageX = e.originalEvent.changedTouches[0].clientX;
            pageY = e.originalEvent.changedTouches[0].clientY;
          }
    
          startX = (target.offset().left - owner.$wrap.offset().left - pageX) * utilx.dtZoom();
          startY = (target.offset().top - owner.$wrap.offset().top - pageY) * utilx.dtZoom();
    
          e.preventDefault();
          e.stopPropagation();

          owner.$wrap.trigger(_E.movestart);
        }
    
        function __onTouchMove(e) {
          if(owner.isMoving && !owner.isHandle) {
            let pageX = e.pageX;
            let pageY = e.pageY;
            let target = owner.$body;
    
            if (e.originalEvent.changedTouches) {
              pageX = e.originalEvent.changedTouches[0].clientX;
              pageY = e.originalEvent.changedTouches[0].clientY;
            }
    
            let targetX = pageX * utilx.dtZoom();
            let targetY = pageY * utilx.dtZoom();
    
            TweenMax.set(target, { x: targetX + startX, y: targetY + startY });
    
            e.preventDefault();
            e.stopPropagation();
          }
        }
    
        function __onTouchEnd(e) {
          if(owner.isMoving) {
            e.preventDefault();
            e.stopPropagation();

            owner.$wrap.trigger(_E.moveend);
          }
    
          owner.isMoving = false;
        }
  

        /*** method ***/
        function __getCode() {
          let r1 = owner.config.radiusMax;
          let r2 = owner.config.radiusMax*2;
          let r9 = (owner.config.radiusMax + owner.config.sensorThick)*2;
          let color0 = "#999";
          let line = owner.config.useRuler ? "line ruler" : "line";
  
          let c = `<div class="${_C.x(_C.compass)}">`;
          c += `<div class="${_C.x(_C.box)}">`;
  
          // .inner (= $inner)
          c += `<div class="${_C.x(_C.inner)}">`;
          c += `<svg viewBox="0 0 ${r2} ${r2}">`;
          c += `<line x1="0px" y1="${r1}px" x2="${r2}px" y2="${r1}px" style="width: ${r2}px; height: ${r2}px; stroke: ${color0};" stroke-dasharray="0 7" stroke-linecap="round" stroke-width="2" />`;
          c += `<line x1="${r1}px" y1="0px" x2="${r1}px" y2="${r2}px" style="width: ${r2}px; height: ${r2}px; stroke: ${color0};" stroke-dasharray="0 7" stroke-linecap="round" stroke-width="2" />`;
          c += '</svg>';
          c += '</div>';

          // .sensor (= $sensor)
          c += `<div class="${_C.x(_C.sensor)}">`;
          c += `<svg viewBox="0 0 ${r9} ${r9}">`;
          c += `<circle class="edge" cx="${r9/2}" cy="${r9/2}" r="${r9/2}" />`;
          c += `<circle class="core" cx="${r9/2}" cy="${r9/2}" r="${owner.config.radiusSensor}" />`;
          c += '</svg>';
          c += '</div>';

          // .outer (= $outer)
          c += `<div class="${_C.x(_C.outer)}"></div>`;

          // .ani (= $ani)
          c += `<div class="${_C.x(_C.ani)}"><div class="canvas"></div><div class="${_C.x(_C.pencil)}"></div></div>`;
  
          // button, line
          c += `<div class="${_C.x(_C.btn_handle)}"><div class="${line}"></div><div class="btn"></div><div class="${_C.x(_C.btn_draw)}"></div></div>`;
  
          c += '</div>';  // .box (= $box)
          c += '</div>';  // .compass (= $body)
  
          return c;
        }

        function __addCSS() {
          if(!(hasCSS || utilx.exist$($(`#${_C._compass}-CSS`, cssWrap)))) $(cssWrap).append(getCSS.call(owner, btnHandle, btnDraw, rulerSrc));
        }
      },
      reset: function() {
        const owner = this;
  
        owner.$box.css({"transform": "rotate(0)"});
        owner.$box.data("angle", 0);
        TweenMax.set(owner.$body, owner.originPosition);

        _setAngle.call(owner, _Config.initAngle, true, owner.config.radius, true);
      },
      destroy: function() {
        const $base = $(owner.config.eventWrap || window);
        $base.off(_E.touchmove + _C.btn_handle, __onHandleMove);
        $base.off(_E.touchend + _C.btn_handle, __onHandleEnd);
        $base.off(_E.mouseleave + _C.btn_handle, __onHandleEnd);
        
        $base.off(_E.touchmove + _C.compass, __onTouchMove);
        $base.off(_E.touchend + _C.compass, __onTouchEnd);
        $base.off(_E.mouseleave + _C.compass, __onTouchEnd);

        $(FrameWork.wrapElement).off(click);
        if(this._super) this._super();
      },
      isShow: function() {
        return utilx.exist$(this.$wrap) ? this.$wrap.is(':visible') : false;
      },
      show: function() {
        if(utilx.exist$(this.$wrap)) this.$wrap.show();
      },
      hide: function() {
        if(utilx.exist$(this.$wrap)) this.$wrap.hide();
      }
    });
  }();

  // Palette
  Palette = (function () {
    const _C = {
      item: ".item",

      id: function(_c) {
        return "#"+_c;
      },
      x: function(_key) {
        if (typeof _key !== "string") return _key;
        _key = String(_key).replace(/(^\s*)|(\s*$)/g, "");
        return String(_key).charAt(0) == "." ? _key.substring(1) : _key;
      }
    }

    const _E = _root_E;

    function initModule(_$wrap, _colors) {
      const owner = this;

      this.$wrap = _$wrap;
      this.colorList = utilx.toArray(_colors);

      for(let i=0;i<this.colorList.length;++i) {
        let $btn = $(`<span class="${_C.x(_C.item)}" style="background-color: ${owner.colorList[i]}"></span>`);
        owner.$wrap.append($btn);
        $btn.on(_E.click, function(e) {
          change.call(owner, $(this).index());
        });
      }

      change.call(this, 0);
    }

    function change(_id) {
      const $list = this.$wrap.children();
      if($list != null && $list.length>_id) this.id = _id;

      for(let i=0; i<$list.length; ++i) {
        $($list[i]).setActive$(i==this.id);
      }

      this.$wrap.trigger(_E.color, getColor.call(this, this.id));
    }

    function getColor(_id) {
      if(this.colorList != null && this.colorList.length>_id) return this.colorList[_id];
      else return "#000000";
    }

    return Class.extend({
      init: function(_$wrap, _colors) {
        initModule.call(this, _$wrap, _colors);
      },
      destroy: function() {
        $(FrameWork.wrapElement).off(click);
        if(this._super) this._super();
      },
      change: change,
      getWrap: function() {
        return this.$wrap;
      },
      getID: function() {
        return this.id;
      },
      getColor: getColor,
      getCurrentColor: function() {
        getColor.call(this, this.id);
      },
      show: function(_b) {
        if(_b == null) _b = true;
        if(utilx.exist$(this.$wrap)) this.$wrap.setActive$(_b);
      },
      hide: function() {
        if(utilx.exist$(this.$wrap)) this.$wrap.removeActive$();
      }
    });
  })();

  RulerBoard.DEFAULT = {
    width: 1778,
    height: 1024,
    isRich: false,
    menu: null,
    menuAlign: null,
    skipcss: false
  };
  RulerBoard.selector = "rulerboard";

  function Plugin(_option, _params) {
    let _dataKey = RulerBoard.selector;

    return this.each(function () {
      var $this = $(this);
      var data = $this.data(_dataKey);
      var options = $.extend(
        {},
        RulerBoard.DEFAULT,
        typeof _option == "object" && _option
      );

      if (!data || typeof data == "string")
        $this.data(_dataKey, (data = new RulerBoard($this, options)));
      if (typeof _option == "string") data[_option](_params);
    });
  }

  window.Protractor2 = Protractor2;
  //window.Compass = Compass;
  window.RulerBoard = RulerBoard;
  $.fn.rulerboard = Plugin;
  $.fn.rulerboard.Constructor = RulerBoard;

  // FrameWork에 등록
  FrameWorkPlus.add("data-rulerboard", "rulerboard");

})(jQuery);


/**
 *  data-input-data : 디교의 기능과 차이가 있음. 혼용하지 말 것.
 */
(function ($) {
  "use strict";

  var InputArea2 = InputArea2 || (function () {
    const PLACEHOLDER_VALUE = "";
    const AUTOCOMPLETE = "autocomplete";
    const PIPE = "|";
    const NULL = "-+-";

    const _C = {
      inputs: "textarea, input:text",
      btn_reset: ".btn-reset",
      btn_check: ".btn-check",
      correct: ".correct",
      wrong: ".wrong",
      answer: ".answer",

      id: function (_c) {
        return "#" + _c;
      },
      x: function (_key) {
        if (typeof _key !== "string") return _key;
        _key = String(_key).replace(/(^\s*)|(\s*$)/g, "");
        return String(_key).charAt(0) == "." || String(_key).charAt(0) == "#"
          ? _key.substring(1)
          : _key;
      },
    };

    const _A = {
      _selector: "data-input-area",
      _reset_kit: "data-reset-kit",
      _answer: "data-answer",
      _value: "data-value",
      _limit: "data-limit",
      _group: "data-group",
      _target: "data-target",
      _input: "data-input",

      user_value: "user-value",
      solution: "solution",
      target: "target",
      btn_reset: "btn-reset",
      btn_check: "btn-check",
      limit: "limit",
      rows: "rows",
      readonly: "readonly",
    };

    const _E = {
      typing: "change keyup paste", //"propertychange change keyup paste input";
      active: "active",
      all: "all",
      notall: "notall",
      none: "none",
      o: "o",
      x: "x",
      success: "success",
      failed: "failed",
    };

    function initModule() {
      let owner = this;
      owner.me = $(owner.element);

      let solution = [];

      // option 데이터 정리
      // options 정리
      if (owner.options.config != null) {
        let config = owner.options.config;
        if (typeof config === "string") {
          config = utilx.trim(config);
          if (config.charAt(0) == "$") config = config.substring(1);
          config = window[config];
        }
        if (config != null && typeof config === "object") {
          for (let k in config) owner.options[k] = config[k];
        }
      }

      // 정답
      if (owner.options.answer != null) solution = utilx.toArray(owner.options.answer);

      // 글자수 제한
      owner.limit = utilx.checkValue(owner.options.limit)
        ? parseInt(owner.options.limit)
        : 0;
      // 제한 글자수가 입력되면 다음 칸으로 이동
      owner.autoTab = utilx.checkValue(owner.options.autoTab) ? utilx.toBoolean(owner.options.autoTab) : true;
      // textarea 스크롤 안되게 막기
      owner.noscroll = utilx.checkValue(owner.options.noscroll)
        ? utilx.toBoolean(owner.options.noscroll)
        : false;
      // 까다롭게 확인할지 여부. 대소문자, 빈칸도 비교
      owner.strict = utilx.checkValue(owner.options.strict)
        ? utilx.toBoolean(owner.options.strict)
        : false;
      // 비교 모드 설정: 0 = 일치/ 1 = 사용자 내용 in 답안/ 2 = 답안 in 사용자 내용
      owner.compareType = utilx.checkValue(owner.options.compare)
        ? parseInt(owner.options.compare)
        : 0;
      // 비교 예외 글자 목록
      owner.exceptionList = utilx.checkValue(owner.options.except)
        ? utilx.toArray(owner.options.except)
        : null;
      // 구분자
      owner.split = owner.options.split != null ? owner.options.split : PIPE;

      // check 버튼 누른 후 수정 가능한지 여부
      owner.editable = utilx.checkValue(owner.options.editable)
        ? utilx.toBoolean(owner.options.editable)
        : false;

      // 채점할 때 정답을 사용자의 답을 지우고 필드에 직접 반영
      owner.overwriteAnswer = utilx.checkValue(owner.options.overwrite)
        ? utilx.toBoolean(owner.options.overwrite)
        : true;

      // btn-reset / btn-check 제어 방법
      owner.useActive = utilx.checkValue(owner.options.active)
        ? utilx.toBoolean(owner.options.active)
        : false;

      // 입력 문자 제한. 현재 숫자만 가능
      owner.keyType =
        owner.options.type != null
          ? String(owner.options.type).toLowerCase().charAt(0)
          : null;

      // 한 글자라도 입력했는지 확인할지 여부 (trigger("active"))
      owner.checkTyping = utilx.checkValue(owner.options.checkTyping)
        ? utilx.toBoolean(owner.options.checkTyping)
        : false;

      // enter키를 받으면 바로 정답 체크
      owner.checkEnter = utilx.checkValue(owner.options.checkEnter)
        ? utilx.toBoolean(owner.options.checkEnter)
        : true;

      // 활성화 막기
      owner.isDisable = false;

      // 목록 초기화
      owner.itemList = owner.me.find(_C.inputs);
      $(owner.itemList).each(function (_idx, _m) {
        // placeholder 문구 일괄 관리
        if (!$(this).hasAttr$("placeholder"))
          $(this).attr("placeholder", PLACEHOLDER_VALUE);

        // 답안 처리
        if (
          $(this).hasAttr$(_A._answer) &&
          utilx.trim($(this).attr(_A._answer)) != ""
        ) {
          $(this).data(_A.solution, utilx.trim($(this).attr(_A._answer)));
          if (owner.options.secret) $(this).removeAttr(_A._answer);
        } else if (solution.length > _idx && solution[_idx] != null) $(this).data(_A.solution, solution[_idx]);

        // 자동 완성 기능 제거
        if ($(this).is("input:text") && !$(this).hasAttr$(AUTOCOMPLETE)) {
          $(this).attr(AUTOCOMPLETE, "off");
        }

        // input:text
        if ($(this).is("input:text")) {
          // 개별 속성을 먼저 반영
          if (
            $(this).hasAttr$(_A._limit) &&
            parseInt($(this).attr(_A._limit)) > 0
          ) {
            utilx.limitInput($(this), parseInt($(this).attr(_A._limit)));
          }
          // 전체 속성 반영
          else if (owner.limit > 0) {
            utilx.limitInput($(this), owner.limit);
          }

          // 입력글자 제한
          if(!$(this).hasAttr$(_A._input)) {
            switch (owner.keyType) {
              case "n":
                $(this).attr(_A._input, "number");
                break;
            }
          }

          // autoTab
          if(
            owner.autoTab &&
            _idx < owner.itemList.length - 1 &&
            $(this).data(_A.limit) != null &&
            $(this).data(_A.limit) > 0
          ) {
            $(this).on("input", function(e) {
              if($(this).val().length >= $(this).data(_A.limit)) {
                setFocus.call(owner, _idx+1);
              }
            });
          }
        }
        // textarea
        else if ($(this).is("textarea")) {
          // 개별 속성을 먼저 반영
          if (
            $(this).hasAttr$(_A._limit) &&
            parseInt($(this).attr(_A._limit)) > 0
          ) {
            utilx.limitTextarea($(this), $(this).attr(_A._limit));
          } else if ($(this).hasAttr$(_A.rows)) {
            utilx.limitTextarea($(this), $(this).attr(_A.rows));
          }
          // 전체 속성 반영
          else if (owner.noscroll) {
            utilx.limitTextareaHeight($(this));
          } else if (owner.limit > 0) {
            utilx.limitTextarea($(this), owner.limit);
          }
          
          // 입력글자 제한
          if(!$(this).hasAttr$(_A._input)) {
            switch (owner.keyType) {
              case "n":
                $(this).attr(_A._input, "number");
                break;
            }
          }
        }

        // 같은 위상의 버튼 처리
        if (
          $(this).parent() != owner.me &&
          $(this).siblings(_C.inputs).length == 0
        ) {
          if ($(this).siblings(_C.btn_check).length == 1) {
            $(this).siblings(_C.btn_check).data(_A.target, $(this));
            $(this).data(_A.btn_check, $(this).siblings(_C.btn_check));
          }

          if ($(this).siblings(_C.btn_reset).length == 1) {
            $(this).siblings(_C.btn_reset).data(_A.target, $(this));
            $(this).data(_A.btn_reset, $(this).siblings(_C.btn_reset));
          }
        }
      });

      // btn-check, btn-reset
      let tempID = new Date();
      tempID = `_inputarea_${utilx.pad(parseInt(Math.random()*999), 4)}`;

      // btn-check: set event handler
      if (utilx.exist$($(_C.btn_check, owner.me))) {
        $(_C.btn_check, owner.me).each(function (_idx, _m) {
          // data-target이 있는 경우
          if ($(this).hasAttr$(_A._target)) {
            let $m = $($(this).attr(_A._target), owner.me);
            if (utilx.exist$($m)) {
              $(this).data(_A.target, $m);
              $m.data(_A.btn_check, $(this));
            }
          }

          // event handler, reset-kit
          if($(this).parent().hasAttr$(_A._reset_kit)) {
            if(owner.me.prop("id") == "") owner.me.prop("id", tempID);

            let id = owner.me.prop("id");
            let option = {};
            
            if($(this).parent().attr(_A._reset_kit) == "") {
              option = {
                target: `"#${id}"`
              };
            }
            else {
              option = $.extend({}, styleToJson(owner.me[0], $(this).parent().attr(_A._reset_kit)), {
                target: `"#${id}"`
              });
            }
            $(this).parent().attr(_A._reset_kit, utilx.jsonToStyle(option));
          }
          else {
            $(this).on(click, function (e) {
              if ($(this).data(_A.target) != null) {
                owner.me.trigger(checkItem.call(owner, $(this).data(_A.target), true) ? _E.o : _E.x, $(this).data(_A.target));
                showAnswer.call(owner, $(this).data(_A.target));
              }
              else {
                showAnswer.call(owner);
              }
            });
          }
        });
      }

      // btn-reset: set event handler
      if (utilx.exist$($(_C.btn_reset, owner.me))) {
        $(_C.btn_reset, owner.me).each(function (_idx, _m) {
          // data-target이 있는 경우
          if ($(this).hasAttr$(_A._target)) {
            let $m = $($(this).attr(_A._target), owner.me);
            if (utilx.exist$($m)) {
              $(this).data(_A.target, $m);
              $m.data(_A.btn_reset, $(this));
            }
          }

          // event handler, reset-kit
          if($(this).parent().hasAttr$(_A._reset_kit)) {
            if(owner.me.prop("id") == "") owner.me.prop("id", tempID);

            let id = owner.me.prop("id");
            let option = {};
            
            if($(this).parent().attr(_A._reset_kit) == "") {
              option = {
                target: `"#${id}"`
              };
            }
            else {
              option = $.extend({}, styleToJson(owner.me[0], $(this).parent().attr(_A._reset_kit)), {
                target: `"#${id}"`
              });
            }
            $(this).parent().attr(_A._reset_kit, utilx.jsonToStyle(option));
          }
          else {
            $(this).on(click, function (e) {
              owner.isDisable = false;
              
              if ($(this).data(_A.target) != null) {
                reset.call(owner, $(this).data(_A.target));
                owner.me.trigger(_E.notall);
              }
              else reset.call(owner);
            });
          }
        });
      }

      // keyboard 처리
      owner.itemList.off(_E.typing).on(_E.typing, function (e) {
        if (
          owner.checkTyping &&
          $(this).is(":visible") &&
          $(this).val().length > 0
        )
          owner.me.trigger(_E.active);

        if (owner.checkEnter && !owner.isDisable) {
          switch (e.which) {
            case 13:
              owner.me.trigger(checkItem.call(owner, $(this), true) ? _E.o : _E.x, $(this));
              showAnswer.call(owner, $(this));
              break;
          }
        }
      });

      // init
      reset.call(owner);
      if (owner.options.secret) this.me.attr(_A._selector, "");
    }

    function reset(_$target) {
      let owner = this;

      // 전체 개체에 적용
      if (_$target == null || _$target == owner.itemList) {
        _clear(owner.itemList, true);
        _setDisable.call(owner, false);

        $(_C.btn_check, owner.me).each(function (_idx, _m) {
          owner.useActive
            ? $(this).addActive$()
            : showButton.call(owner, $(this), true);
        });

        $(_C.btn_reset, owner.me).each(function (_idx, _m) {
          owner.useActive
            ? $(this).removeActive$()
            : showButton.call(owner, $(this), false);
        });
      }
      // 목록에 대한 별도 처리 필요
      else if (Array.isArray(_$target)) {
        $(_$target).each(function (_i, $m) {
          if (utilx.exist$($m)) {
            if ($m.is("textarea") || $m.is("input:text")) {
              _clear($m);
            } else if ($m[0] == owner.me[0]) {
              _clear(owner.itemList);
            }
          }
        });
        
        _checkNo();
      }
      // 특정 개체에만 적용
      else if (
        utilx.exist$(_$target) &&
        (_$target.is("textarea") || _$target.is("input:text"))
      ) {
        _clear(_$target);
        _checkNo();
      }

      // inner method
      function _clear(_$m, _noAct) {
        if (!utilx.exist$(_$m)) return;

        _$m.val("");
        _$m.data(_A.user_value, null);
        _$m.removeAttr(_A.readonly);
        _$m.removeClass(_C.x(_C.answer));
        _$m.removeClass(_C.x(_C.correct));
        _$m.removeClass(_C.x(_C.wrong));

        if(_noAct) return;

        if (_$m.data(_A.btn_check) != null) {
          let $btn = utilx.check$(_$m.data(_A.btn_check));
          owner.useActive
            ? $btn.addActive$()
            : showButton.call(owner, $btn, true);
        }
        if (_$m.data(_A.btn_reset) != null) {
          let $btn = utilx.check$(_$m.data(_A.btn_reset));
          owner.useActive
            ? $btn.removeActive$()
            : showButton.call(owner, $btn, false);
        }
      }

      function _checkNo() {
        if (isNoChecked.call(owner)) {
          if (owner.useActive) {
            //owner.me.find(_C.btn_check).addActive$();
            $(owner.me.find(_C.btn_check)).each(function(_idx, _m) {
              $(this).addActive$();
            });
            owner.me.find(_C.btn_reset).removeActive$();
          } else {
            showButton.call(owner, owner.me.find(_C.btn_check), true);
            showButton.call(owner, owner.me.find(_C.btn_reset), false);
          }
  
          owner.me.trigger(_E.none);
        }
      }
    }

    function destroy() {
      reset.call(owner);
      owner.itemList = null;
    }

    // check: 채점만 진행
    function check(_show) {
      let owner = this;
      if (owner.itemList == null || owner.itemList.length <= 0) return null;

      let _groupList = [];
      let _judge = true;

      for (let i = 0; i < owner.itemList.length; ++i) {
        let _$m = $(owner.itemList[i]);

        // 비교 시작
        // 답은 정해져 있지만, 순서가 상관없을 때. data-value는 첫번째 항목에 지정
        if (_$m.hasAttr$(_A._group)) {
          let key = $.trim(_$m.attr(_A._group));
          let id = _getID(key, _groupList);

          let _value =
            _$m.data(_A.solution) != null ? _$m.data(_A.solution) : "";
          if (typeof _value === "string")
            _value = _wash(_value).split(owner.split);

          let _user = _wash(
            owner.isDisable && _$m.data(_A.user_value) != null
              ? _$m.data(_A.user_value)
              : _$m.val()
          );

          if (id < 0) {
            if (typeof _value == "string") _value = [_value];
            _groupList.push({ key: key, value: _value });
            id = _groupList.length - 1;
          }

          let _t = _groupList[id].value;
          let _x = [];
          let _o = false;

          if (_t != null && _t.length > 0) {
            _o = false;
            _x = [];
            $(_t).each(function (_j, _n) {
              if (_compare(_user, _wash(_n))) _o = true;
              else _x.push(this);
            });

            if (_o) _groupList[id].value = _x;
            _judge = _judge && _o;

            // 정오답 표시
            if (_show) _$m.addClass(_C.x(_o ? _C.correct : _C.wrong));
          }

          if (!_show && !_judge) {
            owner.me.trigger(_E.x);
            return false;
          }
        }
        // 자유 답안, 중복 답안, 일반적인 답안
        else {
          _judge = _judge && checkItem.call(owner, _$m, _show);
        }

        if (!_show && !_judge) {
          owner.me.trigger(_E.x);
          return false;
        }
      }

      return _judge;

      // inner method
      function _wash(_v) {
        if (owner.exceptionList != null && owner.exceptionList.length > 0) {
          for (let i = 0; i < owner.exceptionList.length; ++i) {
            if (owner.exceptionList[i] != null) {
              _v = _v.replace(RegExp(owner.exceptionList[i], ig), "");
            }
          }
        }
        // trim만 시행
        if (owner.strict) {
          return utilx.trim(_v);
        }
        // 대소문자, 빈칸 무시
        else {
          _v = _v.toLowerCase();
          return String(_v)
            .replace(/\s/gi, "")
            .replace(/(^'*)|('*$)/g, "")
            .replace(/(^"*)|("*$)/g, "")
            .replace(/(\.*$)/g, "");
        }
      }
    }

    function checkItem(_$m, _show, _solution) {
      let owner = this;

      let _value = "";
      if (_solution != null) {
        _value = Array.isArray(_solution)
          ? _solution
          : utilx.toArray(_solution);
      } else {
        _value = _$m.data(_A.solution) != null ? _$m.data(_A.solution) : "";
        if (typeof _value === "string")
          _value = _wash(_value).split(owner.split);
      }

      if (!owner.editable) _$m.attr(_A.readonly, true);

      let _user = _wash(
        owner.isDisable && _$m.data(_A.user_value) != null
          ? _$m.data(_A.user_value)
          : _$m.val()
      );

      // 자유 답안
      if (_value == null || _value == "") return true;
      // 중복 답안 가능
      else if (Array.isArray(_value)) {
        let _o = false;

        $(_value).each(function (_j, _n) {
          if (_compare(_user, _wash(_n))) _o = true;
        });

        // 정오답 표시
        if (_show) _$m.addClass(_C.x(_o ? _C.correct : _C.wrong));

        return _o;
      }
      // 그 외: 답안과 일치 여부
      else {
        let _o = _compare(_user, _value);

        // 정오답 표시
        if (_show) _$m.addClass(_C.x(_o ? _C.correct : _C.wrong));

        return _o;
      }

      // inner method
      function _wash(_v) {
        if (owner.exceptionList != null && owner.exceptionList.length > 0) {
          for (let i = 0; i < owner.exceptionList.length; ++i) {
            if (owner.exceptionList[i] != null) {
              _v = _v.replace(RegExp(owner.exceptionList[i], ig), "");
            }
          }
        }
        // trim만 시행
        if (owner.strict) {
          return utilx.trim(_v);
        }
        // 대소문자, 빈칸 무시
        else {
          _v = _v.toLowerCase();
          return String(_v)
            .replace(/\s/gi, "")
            .replace(/(^'*)|('*$)/g, "")
            .replace(/(^"*)|("*$)/g, "")
            .replace(/(\.*$)/g, "");
        }
      }

      function _compare(_sample, _original) {
        // 0 = 비교/ 1 = 사용자 내용 in 답안/ 2 = 답안 in 사용자 내용
        switch (owner.compareType) {
          case 1:
            return _original.indexOf(_sample) >= 0;
          case 2:
            return _sample.indexOf(_original) >= 0;
          default:
            return _sample == _original;
        }
      }
    }

    // 모두 풀었는지 판별
    function isAllChecked() {
      let result = true;

      $(this.itemList).each(function (_idx, _m) {
        if (!$(this).hasClass(_C.x(_C.answer))) {
          result = false;
          return true;
        }
      });

      return result;
    }

    // 하나도 안 풀었는지 판별
    function isNoChecked() {
      let result = true;

      $(this.itemList).each(function (_idx, _m) {
        if ($(this).hasClass(_C.x(_C.answer))) {
          result = false;
          return true;
        }
      });

      return result;
    }

    // 사용자 답안 구하기
    function getValue() {
      let a = [];
      $(this.itemList).each(function (_idx, _m) {
        a.push($(this).val());
      });

      return a.length == 1 ? a[0] : a;
    }

    // showAnswer: 정답 보여줌
    function showAnswer(_$target) {
      let owner = this;

      if (owner.isDisable) return;
      if (!owner.editable) _setDisable.call(owner, true, _$target);

      if (owner.overwriteAnswer) {
        let _group = [];

        let $target;
        if (utilx.exist$(utilx.check$(_$target))) {
          $target = utilx.check$(_$target);

          if ($target.data(_A.btn_check) != null) {
            let $btn = utilx.check$($target.data(_A.btn_check));
            this.useActive
              ? $btn.removeActive$()
              : showButton.call(owner, $btn, false);
          }

          if ($target.data(_A.btn_reset) != null) {
            let $btn = utilx.check$($target.data(_A.btn_reset));
            this.useActive
              ? $btn.addActive$()
              : showButton.call(owner, $btn, true);
          }
        }
        else $target = owner.itemList;

        $target.each(function (_idx, _m) {
          $(this).data(
            _A.user_value,
            $.trim($(this).val()) == "" ? NULL : $(this).val()
          );

          // group
          if ($(this).hasAttr$(_A._group)) {
            if (_group.length <= 0) {
              if ($(this).data(_A.solution) != null) {
                _group.push({
                  key: $(this).attr(_A._group),
                  data: _convertGroupValue($(this).data(_A.solution)),
                });

                if (owner.overwriteAnswer) {
                  $(this).val(_getGroupValue(_group[0]));
                  $(this).addClass(_C.x(_C.answer));
                }
              }
            } else {
              let _none = true;
              for (let i = 0; i < _group.length; ++i) {
                if (
                  _group[i] != null &&
                  _group[i].key == $(this).attr(_A._group)
                ) {
                  _none = false;

                  if (owner.overwriteAnswer) {
                    $(this).val(_getGroupValue(_group[i]));
                    $(this).addClass(_C.x(_C.answer));
                  }
                  break;
                }
              }

              if (_none) {
                if ($(this).data(_A.solution) != null) {
                  _group.push({
                    key: $(this).attr(_A._group),
                    data: _convertGroupValue($(this).data(_A.solution)),
                  });
                }

                if (owner.overwriteAnswer) {
                  $(this).val(_getGroupValue(group[group.length - 1]));
                  $(this).addClass(_C.x(_C.answer));
                }
              }
            }
          }
          // 일반
          else if ($(this).data(_A.solution) != null) {
            let value = $.trim($(this).data(_A.solution));

            if (owner.overwriteAnswer) {
              $(this).val(
                value.indexOf(owner.split) >= 0
                  ? value.split(owner.split)[0]
                  : value
              );
              $(this).addClass(_C.x(_C.answer));
            }
          }
          else {
            $(this).addClass(_C.x(_C.answer));
          }
        });
      }

      if (isAllChecked.call(owner)) {
        if (owner.useActive) {
          owner.me.find(_C.btn_check).removeActive$();
          //owner.me.find(_C.btn_reset).addActive$();
          $(owner.me.find(_C.btn_reset)).each(function(_idx, _m) {
            $(this).addActive$();
          });
        }
        else {
          showButton.call(owner, owner.me.find(_C.btn_check), false);
          showButton.call(owner, owner.me.find(_C.btn_reset), true);
        }

        owner.me.trigger(_E.all);
        owner.me.trigger(
          check.call(owner, true) ? _E.success : _E.failed
        );
      }

      // inner methods
      function _getGroupValue(_data) {
        if (_data != null && _data.data != null && _data.data.length > 0)
          return _data.data.shift();
        return "";
      }

      function _convertGroupValue(_v) {
        return _v.split(owner.split);
      }
    }

    // 첫번째 입력 개체에 포커스 주기
    function setFocus(_id) {
      if (_id == null) _id = 0;
      if (this.itemList != null) {
        if (_id < 0) {
          $(this.itemList).each(function (_idx, _m) {
            $(this).blur();
          });
        }
        if (_id >= 0 && _id < this.itemList.length) this.itemList[_id].focus();
      }
    }

    // 버튼을 css를 이용해서 보이고 숨김
    function showButton(_$m, _b) {
      _$m.each(function(_idx, _m) {
        if(!$(this).parent().hasAttr$(_A._reset_kit)) $(this).css("visibility", _b ? "visible" : "hidden");
      });
    }

    /////////////////////////////////////////
    ///// local method
    /////////////////////////////////////////
    function _setDisable(_b, _$target) {
      let owner = this;
      let $target;

      if(_$target != null) {
        if(!utilx.exist$(utilx.check$(_$target))) return;
        $target = utilx.check$(_$target);
      }
      else {
        owner.isDisable = _b;
        $target = $(owner.itemList);
      }

      if (_b) {
        $target.each(function (_idx, _m) {
          $(this).attr(_A.readonly, true);
        });
      } else {
        $target.each(function (_idx, _m) {
          $(this).removeAttr(_A.readonly);
        });
      }
    }

    return BaseUI.extend({
      init: function (_element, _options) {
        this._super(_element, _options);
        initModule.call(this);
      },

      change: function (_idx) {},

      reset: reset,

      destroy: function () {
        destroy.call(this);

        $(FrameWork.wrapElement).off(click);
        if(this._super) this._super();
      },

      okAnswer: function (_callback) {
        let judge = check.call(this);
        if (_callback != null && typeof _callback == "function")
          _callback(judge);
      },

      showAnswer: showAnswer,
      setFocus: setFocus,

      getValue: function (_callback) {
        if (_callback != null && typeof _callback === "function") {
          _callback(getValue.call(this));
        }
      },
      getAnswer: function (_callback) {
        if (_callback != null && typeof _callback === "function") {
          if (this.itemList != null && this.itemList.length > 0) {
            let t = [];
            this.itemList.each(function (_idx, _m) {
              if ($(this).data(_A.solution) != null)
                t[_idx] = $(this).data(_A.solution);
            });

            _callback(t);
          }
        }
      },
      setDisable: function (_b) {
        if ((this.isDisable = _b)) {
          $(this.itemList).each(function () {
            $(this).data(
              _A.user_value,
              $(this).val() != null && utilx.trim($(this).val()) != ""
                ? utilx.trim($(this).val())
                : null
            );
            $(this).attr(_A.readonly, true);
            $(this).blur();
          });
        } else {
          $(this.itemList).each(function () {
            $(this).removeAttr(_A.readonly);
          });
        }
      },
    });
  })();

  InputArea2.DEFAULT = {
    answer: [],
    config: null,
    secret: true,
    checkTyping: false,
    checkEnter: true,
    active: false,
    type: null,

    limit: 0,
    autoTab: true,
    noscroll: false,
    strict: false,
    compare: 0,
    editable: false,
    overwrite: true,
    except: null,
  };
  InputArea2.selector = "inputArea";

  function Plugin(_option, _params) {
    let _dataKey = InputArea2.selector;

    return this.each(function () {
      var $this = $(this);
      var data = $this.data(_dataKey);
      var options = $.extend(
        {},
        InputArea2.DEFAULT,
        typeof _option == "object" && _option
      );

      if (!data || typeof data == "string")
        $this.data(_dataKey, (data = new InputArea2($this, options)));
      if (typeof _option == "string") data[_option](_params);
    });
  }

  window.InputArea2 = InputArea2;
  $.fn.inputArea = Plugin;
  $.fn.inputArea.Constructor = InputArea2;

  // FrameWork에 등록
  FrameWorkPlus.add("data-input-area", "inputArea");
  
})(jQuery);


/**
 *  data-reset-kit
 */
(function ($) {
  "use strict";

  const _root_E = {
    control: "control"
  }

  var qBoxClass = (function() {
    const _C = {
      js_targ: ".js-targ",
      ans: ".ans",
      active: ".active",

      id: function(_c) {
        return "#"+_c;
      },
      x: function(_key) {
        if (typeof _key !== "string") return _key;
        _key = String(_key).replace(/(^\s*)|(\s*$)/g, "");
        return String(_key).charAt(0) == "." ? _key.substring(1) : _key;
      },
    }

    const _E = _root_E;

    function check() {
      if(this.$qBox != null && this.$qBox.length > 0) {
        $(this.$qBox).each(function(_idx, _m) {
          $(this).addActive$();
        });

        if(this.$ans != null && this.$ans.length > 0) {
          $(this.$ans).each(function(_idx, _m) {
            $(this).addActive$();
          });
        }
      }
    }

    function reset() {
      if(this.$qBox != null && this.$qBox.length > 0) {
        this.$qBox.removeActive$();
        if(this.$ans != null && this.$ans.length > 0) this.$ans.removeActive$();
      }
    }

    return Class.extend({
      init: function(_$wrap) {
        const owner = this;

        owner.$wrap = utilx.check$(_$wrap);
        if(!utilx.exist$(owner.$wrap)) return;

        owner.$qBox = owner.$wrap.find(_C.js_targ);
        if(owner.$qBox.length > 0) {
          owner.$ans = owner.$qBox.filter(_C.ans);
          owner.$qBox.on(click, function(e) {
            owner.$wrap.trigger(_E.control);
          });
        }
      },
      check: check,
      reset: reset,
      destroy: function() {
        $(FrameWork.wrapElement).off(click);
        if(this._super) this._super();
      },
      getWrap: function() {
        return this.$wrap;
      },
      isAll: function() {
        const owner = this;

        if(owner.$ans != null && owner.$ans.length > 0) {
          if(owner.$ans.filter(_C.active).length == owner.$ans.length) return true;
        }
        else {
          if(owner.$qBox.filter(_C.active).length == owner.$qBox.length) return true;
        }

        return false;
      },
      isNone: function() {
        const owner = this;

        if(owner.$ans != null && owner.$ans.length > 0) {
          if(owner.$ans.filter(_C.active).length <=0) return true;
        }
        else {
          if(owner.$qBox.filter(_C.active).length <=0) return true;
        }

        return false;
      }
    });
  })();

  var ResetKit = ResetKit || (function () {
    const _C = {
      btn_reset: ".btn-reset",
      btn_check: ".btn-check",
      show: ".show",

      id: function(_c) {
        return "#"+_c;
      },
      x: function(_key) {
        if (typeof _key !== "string") return _key;
        _key = String(_key).replace(/(^\s*)|(\s*$)/g, "");
        return (String(_key).charAt(0) == "." || String(_key).charAt(0) == "#") ? _key.substring(1) : _key;
      }
    }

    const _E = $.extend({}, _root_E, {
      check: "check",
      reset: "reset",
      all: "all",
      notall: "notall",
      none: "none"
    });

    const _Type = {
      none: 0,
      inputArea: 1,
      draggable: 2,
      drawline: 3,
    }

    function initModule() {
      const owner = this;

      this.me = $(owner.element);
      
      owner.isToggle = owner.options.toggle != null ? utilx.toBoolean(owner.options.toggle) : true;
      owner.useActive = owner.options.active != null ? utilx.toBoolean(owner.options.active) : true;

      // target
      if(owner.options.target != null) {
        let list;

        if(typeof owner.options.target == "string") list = utilx.toArray(owner.options.target);
        else if(utilx.exist$(owner.options.target)) list = [owner.options.target];

        if(list != null && list.length > 0) {
          owner.targetList = [];
          owner.completeList = [];

          for(let i=0; i<list.length; ++i) {
            const $m = utilx.check$(list[i]);
            if(getType.call(owner, $m) == _Type.inputArea) {
              let id = i;
              $m.on(_E.all, function(e) {
                owner.completeList[id] = true;
                setResetMode.call(owner, checkComplete.call(owner));
              });
              $m.on(_E.notall, function(e) {
                owner.completeList[id] = false;
                setResetMode.call(owner, checkComplete.call(owner));
              });
            }

            owner.targetList.push($m);
            owner.completeList.push(false);
          }
        }
      }

      // qBox
      if(owner.options.qBox != null) addQBox.call(owner, owner.options.qBox);

      // popup
      if(owner.options.popup != null) owner.$popup = utilx.check$(owner.options.popup);

      // btn-check
      owner.$btnCheck = this.me.find(_C.btn_check);
      if(utilx.exist$(owner.$btnCheck)) {
        owner.$btnCheck.on(click, function(e) {
          check.call(owner);
        });
      };

      // btn-reset
      owner.$btnReset = this.me.find(_C.btn_reset);
      if(utilx.exist$(owner.$btnReset)) {
        owner.$btnReset.on(click, function(e) {
          reset.call(owner);
        });
      };

      reset.call(owner, true);
    }

    function check() {
      const owner = this;

      // 버튼 처리
      setResetMode.call(this, true);

      if(utilx.exist$(this.$popup)) this.$popup.addClass(_C.x(_C.show));
      if(this.completeList != null) this.completeList.fill(true);

      // 각 모듈 메소드 처리
      let judge = true;

      // targetList
      if(this.targetList != null && this.targetList.length>0) {
        for(let i=0; i<this.targetList.length; ++i) {
          if(utilx.exist$(this.targetList[i])) judge = judge && _do(this.targetList[i]);
        }
      }

      // instanceList
      if(this.instanceList != null && this.instanceList.length>0) {
        for(let i=0; i<this.instanceList.length; ++i) {
          if(this.instanceList[i] != null) this.instanceList[i].check();
        }
      }

      this.me.trigger(_E.check, judge);

      // inner method
      function _do(_$m) {
        let judge = false;

        if(getType.call(owner, _$m) != _Type.none) {
          judge = utilx.fn.okAnswer(_$m);
          utilx.fn.showAnswer(_$m);
        }

        return judge;
      }
    }

    function reset(_noAct) {
      const owner = this;

      // 버튼 처리
      setResetMode.call(this, false);

      if(utilx.exist$(this.$popup)) this.$popup.removeClass(_C.x(_C.show));
      if(this.completeList != null) this.completeList.fill(false);

      // 각 모듈 메소드 처리
      // targetList
      if(this.targetList != null && this.targetList.length>0) {
        for(let i=0; i<this.targetList.length; ++i) {
          if(utilx.exist$(this.targetList[i])) _do(this.targetList[i]);
        }
      }

      // instanceList
      if(this.instanceList != null && this.instanceList.length>0) {
        for(let i=0; i<this.instanceList.length; ++i) {
          if(this.instanceList[i] != null) this.instanceList[i].reset();
        }
      }

      this.me.trigger(_E.reset);

      // inner method
      function _do(_$m) {
        if(getType.call(owner, _$m) != _Type.none) {
          utilx.fn.reset(_$m);
        }
      }
    }

    // qBox 처리
    function addQBox(_$wrap) {
      const owner = this;

      if(utilx.exist$(utilx.check$(_$wrap))) {
        const qBox = new qBoxClass(_$wrap);
        qBox.getWrap().on(_E.control, function(e) {
          setTimeout(function() {
            setResetMode.call(owner, checkComplete.call(owner));
          }, 0);
        });

        if(this.instanceList == null) this.instanceList = [];
        this.instanceList.push(qBox);
      }
    }

    // 모두 풀었는지 여부 확인
    function checkComplete() {
      if(
        (this.completeList == null || this.completeList.length <= 0) &&
        (this.instanceList == null || this.instanceList.length <= 0)
      ) return false;

      // completeList
      if(this.completeList != null && this.completeList.length > 0) {
        for(let i=0; i<this.completeList.length; ++i) {
          if(this.completeList[i] == false) return false;
        }
      }

      // instanceList
      if(this.instanceList != null && this.instanceList.length > 0) {
        for(let i=0; i<this.instanceList.length; ++i) {
          let m = this.instanceList[i];
          if(m instanceof qBoxClass && !m.isAll()) return false;
        }
      }

      return true;
    }

    // 버튼 처리
    function setResetMode(_b) {
      const owner = this;

      // 버튼 처리
      if(this.isToggle) {
        // btnReset이 보이게 처리
        if(_b) {
          if(utilx.exist$(this.$btnReset)) {
            $(this.$btnReset).each(function(_idx, _m) {
              owner.useActive ? $(this).addActive$() : $(this).show();
            });
          }
  
          if(utilx.exist$(this.$btnCheck)) {
            this.useActive ? this.$btnCheck.removeActive$() : this.$btnCheck.hide();
          }
        }
        else {
          if(utilx.exist$(this.$btnReset)) {
            this.useActive ? this.$btnReset.removeActive$() : this.$btnReset.hide();
          }
  
          if(utilx.exist$(this.$btnCheck)) {
            $(this.$btnCheck).each(function(_idx, _m) {
              owner.useActive ? $(this).addActive$() : $(this).show();
            });
          }
        }
      }
    }

    function getType(_$m) {
      if(utilx.exist$(_$m)) {
        if(_$m.hasAttr$("data-input-area")) return _Type.inputArea;
        else if(_$m.hasAttr("data-draggable")) return _Type.draggable;
        else if(_$m.hasAttr("data-drawline")) return _Type.drawline;
      }

      return _Type.none;
    }

    return BaseUI.extend({
      init: function (element, options) {
        this._super(element, options);
        initModule.call(this);
      },
      destroy: function() {
        $(FrameWork.wrapElement).off(click);
        if(this._super) this._super();
      },
      check: check,
      reset: reset,
      qBox: addQBox
    });
  })();

  ResetKit.DEFAULT = {
    target: null,
    qBox: null,
    popup: null,
    toggle: true,
    active: false,
  };
  ResetKit.selector = "reset-kit";

  function Plugin(_option, _params) {
    let _dataKey = ResetKit.selector;

    return this.each(function () {
      var $this = $(this);
      var data = $this.data(_dataKey);
      var options = $.extend(
        {},
        ResetKit.DEFAULT,
        typeof _option == "object" && _option
      );

      if (!data || typeof data == "string")
        $this.data(_dataKey, (data = new ResetKit($this, options)));
      if (typeof _option == "string") data[_option](_params);
    });
  }

  window.ResetKit = ResetKit;
  $.fn.resetkit = Plugin;
  $.fn.resetkit.Constructor = ResetKit;

  // FrameWork에 등록
  FrameWorkPlus.add("data-reset-kit", "resetkit");

})(jQuery);


/**
 *  data-dropdown-kit
 */
(function ($) {
  "use strict";

  var DropDownKit = DropDownKit || (function () {
    const _C = {
      btn_open: ".btn-open",

      id: function(_c) {
        return "#"+_c;
      },
      x: function(_key) {
        if (typeof _key !== "string") return _key;
        _key = String(_key).replace(/(^\s*)|(\s*$)/g, "");
        return (String(_key).charAt(0) == "." || String(_key).charAt(0) == "#") ? _key.substring(1) : _key;
      }
    }

    const _E = {
      open: "open",
      opened: "opened",
      close: "close",
      closed: "closed"
    };

    function initModule() {
      const owner = this;

      this.me = $(owner.element);
      this.me.css({visibility: "hidden"});
      if(owner.options.mask) this.me.css({overflow: "hidden"});

      this.ease = Sine.easeOut;
      this.term = parseFloat(owner.options.term);
      this.useEvent = utilx.checkValue(owner.options.useEvent) ? utilx.toBoolean(owner.options.useEvent) : false;

      this.$next = owner.options.link != null ? utilx.check$(owner.options.link) : null;
      this.targetY0 = 0;
      if(utilx.exist$(this.$next)) this.targetY0 = this.$next.position().top;
      
      if(owner.options.content != null) this.$content = utilx.check$(owner.options.content);
      if(!utilx.exist$(this.$content)) this.$content = this.me.children().eq(0);
      if(!utilx.exist$(this.$content)) {
        this.me.append(`<div style="height: 100px;"></div>`);
        this.$content = this.me.children().eq(0);
      }

      if(owner.options.range > 0) {
        this.range = parseInt(owner.options.range);
        _setOpener();
      }
      else {
        setTimeout(function() {
          owner.range = owner.$content.height();
          _setOpener(true);
        }, 100);
      }

      // inner method
      function _setOpener(_adjust) {
        owner.me.css({visibility: "visible"});

        owner.$button = owner.options.button != null ? utilx.check$(owner.options.button) : owner.me.find(_C.btn_open);

        if(!utilx.exist$(owner.$button)) {
          owner.$content.append(`<div class="${_C.x(_C.btn_open)}" data-button style="position: relative; bottom: 0px;"></div>`);
          owner.$button = owner.me.find(_C.btn_open);

          _adjust = false;
        }

        owner.buttonHeight = 0;
        if(owner.options.buttonHeight > 0) owner.buttonHeight = parseInt(owner.options.buttonHeight);
        else if(utilx.exist$(owner.$content.find(owner.$button))) owner.buttonHeight = owner.$button.height();

        if(_adjust) owner.range -= owner.buttonHeight;
        
        owner.$button.on(click, function(e) {
          owner.me.isActive$() ? close.call(owner) : open.call(owner);
        });

        if(owner.options.initOpen) open.call(owner, true);
        else close.call(owner, true);
      }
    }

    function open(_quick) {
      const owner = this;
      const callback = this.useEvent && !_quick ? function() { owner.me.trigger(_E.opened); } : null;

      let t = _quick ? 0 : this.term;

      this.me.addActive$();
      if(utilx.exist$(this.$button)) this.$button.addActive$();

      TweenLite.set(this.me, {height: this.range + this.buttonHeight});
      if(utilx.exist$(this.$content)) TweenLite.to(this.$content, t, { y: 0, ease: owner.ease });
      if(utilx.exist$(this.$next)) TweenLite.to(this.$next, t, { y: this.range, ease: owner.ease, onComplete: callback });

      this.me.trigger(_E.open);
    }

    function close(_quick) {
      const owner = this;
      const callback = this.useEvent && !_quick ? function() { owner.me.trigger(_E.closed); } : null;

      let t = _quick ? 0 : this.term;

      this.me.removeActive$();
      if(utilx.exist$(this.$button)) this.$button.removeActive$();

      TweenLite.to(this.me, t, { height: this.buttonHeight, ease: owner.ease });
      if(utilx.exist$(this.$content)) TweenLite.to(this.$content, t, { y: 0-this.range, ease: owner.ease });
      if(utilx.exist$(this.$next)) TweenLite.to(this.$next, t, { y: 0, ease: owner.ease, onComplete: callback });

      this.me.trigger(_E.close);
    }

    return BaseUI.extend({
      init: function (element, options) {
        this._super(element, options);
        initModule.call(this);
      },
      destroy: function() {
        $(FrameWork.wrapElement).off(click);
        if(this._super) this._super();
      },
      open: function(_quick) {
        open.call(this, _quick);
      },
      close: function(_quick) {
        close.call(this, _quick);
      }
    });
  })();

  DropDownKit.DEFAULT = {
    content: null,
    button: null,
    link: null,
    range: 0,
    buttonHeight: 0,
    useEvent: false,
    term: 0.3,
    mask: true,
    initOpen: false
  };
  DropDownKit.selector = "dropdown-kit";

  function Plugin(_option, _params) {
    let _dataKey = DropDownKit.selector;

    return this.each(function () {
      var $this = $(this);
      var data = $this.data(_dataKey);
      var options = $.extend(
        {},
        DropDownKit.DEFAULT,
        typeof _option == "object" && _option
      );

      if (!data || typeof data == "string")
        $this.data(_dataKey, (data = new DropDownKit($this, options)));
      if (typeof _option == "string") data[_option](_params);
    });
  }

  window.DropDownKit = DropDownKit;
  $.fn.dropdownkit = Plugin;
  $.fn.dropdownkit.Constructor = DropDownKit;

  // FrameWork에 등록
  FrameWorkPlus.add("data-dropdown-kit", "dropdownkit");

})(jQuery);