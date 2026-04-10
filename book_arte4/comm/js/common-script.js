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
        swiper.slideTo(stdCode1 - 1);
        swiper.on("slideChange", function ( e ) {
          console.log("page1 변경 : " +swiper.activeIndex);
        });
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
        resetInteraction();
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

    function resetInteraction() {
      var btnAnsArr = document.querySelectorAll('.btnShowAns');
      btnAnsArr.forEach( ( btnAns ) => {
        // console.log( btnAns );
        var container = btnAns.closest('.swiper-slide');
        // console.log( container );
        if ( !container.classList.contains('swiper-slide-active') ) {
          if ( btnAns.classList.contains('answer-btn') ) {
            btnAns.click();
          }
          btnAns.click();
        }
      })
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

      // 이전/다음 버튼 제어 추가
      $('#page_std footer .page_navi').addClass('disabled');
    });
    $(".popClose").on(click, function (e) {
      var $pop = $(this).parents(".popSolve");
      $pop.fadeOut();
      $pop.closest(".con_contents").find('.swiper .swiperBtn').removeClass('disabled');
      //$(this).parents(".swiper").find('.swiperBtn').removeClass('disabled');

      // 이전/다음 버튼 제어 추가
      $('#page_std footer .page_navi').removeClass('disabled');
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
      $(this).closest(".con_contents").find('.swiper .swiperBtn').removeClass('disabled');
      //$(this).parents(".swiper").find('.swiperBtn').removeClass('disabled');

      // 이전/다음 버튼 제어 추가
      $('#page_std footer .page_navi').removeClass('disabled');
    });
    $(".solveContent, .solveBox, .popExContent, .popExBox, .popMannerBox, .popMannerTxt, .popRoleBox, .popRoleBox .scrollbar, .videoBox").on(click, function (e) {//버블링 방지
      e.preventDefault();
      e.stopPropagation();
    });
    $(".popEx, .popRole, .popManner").on(click, function (e) {//예시팝업,활동팝업,놀이예절 바탕클릭 닫기
      $(this).removeClass("show").hide();
      $(this).closest(".con_contents").find('.swiper .swiperBtn').removeClass('disabled');
      //$(this).parents(".swiper").find('.swiperBtn').removeClass('disabled');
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

  //std 직접 접근시 하단 스와이퍼 버튼 정렬 오류로 인해 한번더 실행
  /*$(".sub-page1.swiper, .sub-page2.swiper").each(function () {
      // 하단 스와이퍼 버튼을 가운데 정렬합니다.
      const $base = $("#p_std");  //$(this).parent();
      const $swiper = $(this);
      setTimeout(function(){
          //let margin = parseInt(String($page.children().last().css("margin-right")).replace("px",""));
          const $page = $swiper.find(".swiper-pagination");
          let margin = 0;
          for(let i=2;i<=10;++i) $page.removeClass("ball"+i);
          $page.css({"right": "auto", "left": Math.round(($base.width() - $page.width() + margin)/2) + "px"})
        }, 150);
  });*/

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

    //퀴즈 버튼 임시
    //$("#page_std header").append('<div class="pluginsQuiz">퀴즈</div>');

  });

  // 프레임 워크 start
  $(window).on("framework-start", function () {

    checkSubpages();
    setImgFullEvent();
    setTextareaRow();
    setInput();

    $(".tab-menu.next-view").each(function(idx, item){

      let _tabMenu = $(item);
      let _tabBtn = $(item).find(".tab-btn");
      let _target = _tabBtn.attr("data-target");

      console.log("_target" + _target)

      let _nextBtn = $(_tabBtn).find(".tab-next-btn");
      let _prevBtn = $(_tabBtn).find(".tab-prev-btn");

      let _layer = $(_target).find(".tab-layer");
      let _total = _layer.length;
      let current = 1;

      console.log(_target + " + " + _layer.length)

      let chageTab = function(pageIdx){

          if(pageIdx>=_total){
              pageIdx = _total;
              _nextBtn.hide();
              _prevBtn.show();
              _nextBtn.addClass("disable");
              _prevBtn.removeClass("disable");
          }else if(pageIdx<=1){
              pageIdx = 1;
              _nextBtn.show();
              _prevBtn.hide();
              _nextBtn.removeClass("disable");
              _prevBtn.addClass("disable");
          }else{
              _nextBtn.show();
              _prevBtn.show();
              _nextBtn.removeClass("disable");
              _prevBtn.removeClass("disable");
          }

          if (_tabMenu.data("tabmenu")){
              console.log("-----"+pageIdx);
              current = pageIdx;
              _tabMenu.tabmenu("changeTab", current);
          }

      }

      $(_nextBtn).on(click, function(){
          current++;
          chageTab(current)
      })
      $(_prevBtn).on(click, function(){
          current--;
          chageTab(current)
      })       

      chageTab(1);
   })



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
      $("#main-click-audio").audioControl('volume', .5);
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
    //플러그인 test
    // $("#page_std .pluginsQuiz").on("click",function(){      
    //     Ui.switchScene("pluginsQuiz");      
    // });

    //계산기
    $("#page_std #calc").on("click", function () {
      Tools.Calc.selectBtn();
    });

    //영상 자막 보이기
    let $temp = $("#p_std").find("[data-video-control]");
    if($temp.length > 0) {
      $temp.each(function(_idx, _m) {
        if(utilx.styleToJson($(this).attr("data-video-control")).caption != null) {
          $(".caption", $(this)).show();
          $(".video-player .caption-btn", $(this)).addClass("active");
        }
      });
    }


  });

  // 프레임 워크 destroy
  $(window).on("framework-destroy", function () {
    removeInput();

    $('#page_std .button, #page_std *[data-button], #page_std .button').off("click " + touchstart);
    $(document).on(touchstart);
    $("#page_std .sub-page1 .swiper, #page_std .sub-page2 .swiper").each(function () {
      $(this).data("swiper").off("slideChange");
    });
    $(".img-full, .img-full-layer").off("click");
    $(wrap + " *[data-draggable], " + wrap + " *[data-drawline], " + wrap + " *[data-quiz-choice]").off("success finish failed");
    $("#smile-audio1, #smile-audio2, #smile-audio3").off("finish");
    $(".zoom-nav .minus-btn, .zoom-nav .plus-btn, .zoom-nav .original-btn").off(click);
    $(".zoomable").off("change");
    $(".zoom-slider").off("change");
    $('#page_std *[data-draggable]').off("start end");
    if (smileTabs) smileTabs.off("change");
    $(document).off("keydown");
    //특화 자료 버튼 임시         
    $("#page_std header .pluginsQuiz").remove();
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
        if (String(_key).charAt(0) == "*") return true;
        if (String(_key).charAt(0) == "[") return true;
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
      if (utilx.type(_v) == "boolean") return _v;
      if (utilx.type(_v) == "null" || utilx.type(_v) == "undefined") return false;

      let _s = utilx.trim(_v).replace(/'"/gi, "").toLowerCase();

      switch (_s) {
        case "false":
        case "0":
          return false;

        case "true":
        case "1":
        default:
          return true;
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
    const getNumber = function (_v, _id, _toString) {
      if(_toString == null && typeof _id == "boolean") {
        _toString = _id;
        _id = -1;
      }

      if(_id == null) _id = -1;
      let t = String(_v).replace(/[^0-9.-]/g, ',').split(',').filter((m, i) => (m !== undefined && m !== ''));

      if(t==null || t.length<=0) {
        return null;
      }
      else if(t.length <= _id || _id < 0) {
        return _toString ? String(t.pop()) : Number(t.pop());
      }
      else {
        return _toString ? String(t[_id]) : Number(t[_id]);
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

    // type: 타입 테스트
    const type = function(_m) {
      if(_m instanceof jQuery) return "jquery";
      let t = Object.prototype.toString.call(_m).slice(8, -1);
      if(t.indexOf("HTML") == 0) return t;
      return t.toLowerCase();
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
      type: type,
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
// RulerBoard --> 생략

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
      reset.call(this);
      this.itemList = null;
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
      if (typeof _option === "string" && typeof data[_option] === "function") data[_option](_params);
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

          if($(this).getAttr$("data-button", "displayTarget") != null) {
            const $t = utilx.check$($(this).getAttr$("data-button", "displayTarget"));
            if(utilx.exist$($t)) {
              $t.addClass("show");
              $t.show();
            }
          }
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

        if(this.$qBox != null && this.$qBox.length > 0) {
          $(this.$qBox).each(function(_idx, _m) {
            const o = $(this).getAttr$("data-button", "displayTarget");
            if(o != null) {
              const $t = utilx.check$(o);
              if(utilx.exist$($t)) {
                $t.removeClass("show");
                $t.hide();
              }
            }
          });
        }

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
      if (typeof _option === "string" && typeof data[_option] === "function") data[_option](_params);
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
      if (typeof _option === "string" && typeof data[_option] === "function") data[_option](_params);
    });
  }

  window.DropDownKit = DropDownKit;
  $.fn.dropdownkit = Plugin;
  $.fn.dropdownkit.Constructor = DropDownKit;

  // FrameWork에 등록
  FrameWorkPlus.add("data-dropdown-kit", "dropdownkit");

})(jQuery);


/**
 *  data-link-kit
 */
(function ($) {
  "use strict";

  var LinkKit = LinkKit || (function () {
    let isMobile = 'ontouchstart' in window;
    let click = isMobile ? "touchend" : "click";

    function initModule() {
      this.me = $(this.element);

      if(this.options.std != null) initStd.call(this, this.options.std);
      else initLink.call(this);
    }

    function initStd(_std) {
      const owner = this;

      if(this.me.hasAttr$("data-button")) {
        this.me.on(click, function(e) {
          goStd.call(owner, _std);
        });
      }
    }

    function initLink() {
      const owner = this;

      let target = "";
      let source = "";
      if(this.options.href != null) source = utilx.trim(this.options.href);
      else if(this.options.source != null) source = utilx.trim(this.options.source);
      if(source == null || source == "") return;

      if(this.options.download != null) {
        if(utilx.trim(this.options.download).toLowerCase() == "true") target = source.split("/").pop();
        else target = utilx.trim(this.options.download);
      }

      if(source.toLowerCase().indexOf("http") < 0 && source.indexOf(FrameWork.rootPath) < 0) {
        if(source.charAt(0) == "/") source = source.substring(1);
        source = FrameWork.rootPath + source;
      }

      this.source = source;
      if(target != "") this.target = target;

      if(this.me.hasAttr$("data-button")) {
        this.me.on(click, function(e) {
          open.call(owner, owner.source);
        });
      }
    }

    function goStd(_std) {
      let t = utilx.toArray(_std);
      Ui.switchScene("std", {"std_code": t});
    }

    function open(_s, _t) {
      const owner = this;

      if(_s == null) _s = owner.source;

      try {
        if(window.APP){
          window.APP.openFile(_s);
        }
        else {
          let prop = {"href": _s};

          if(owner.options != null) {
            for(let key in owner.options) {
              switch(key) {
                case "href":
                case "download":
                case "source":
                case "target":
                  break;

                default:
                  prop[key] = owner.options[key];
              }
            }
          }

          if(owner.target == null && _t == null) prop["target"] = "_blank";
          else prop["download"] = _t != null ? _t : owner.target;

          let btn = document.createElement("a");
          $(btn).prop(prop)[0].click();
          btn = null;
        }
      }
      catch(err) { }
    }

    return BaseUI.extend({
      init: function (element, options) {
        this._super(element, options);
        initModule.call(this);
      },
      destroy: function() {
        if(this._super) this._super();
      },
      std: goStd,
      open: open,
      download: function(_s) {
        let target = "";
        let t = utilx.toArray(_s);

        if(t != null) {
          if(t.length > 0) _s = utilx.trim(t[0]);
          if(t.length > 1) target = utilx.trim(t[1]);
        }

        if(_s == null) _s = this.source;
        if(target == "") target = _s.split("/").pop();
        open.call(this, _s, target);
      }
    });
  })();

  LinkKit.DEFAULT = {
    source: "",
    target: ""
  };
  LinkKit.selector = "link-kit";

  function Plugin(_option, _params) {
    let _dataKey = LinkKit.selector;

    return this.each(function () {
      var $this = $(this);
      var data = $this.data(_dataKey);
      var options = $.extend(
        {},
        LinkKit.DEFAULT,
        typeof _option == "object" && _option
      );

      if (!data || typeof data == "string")
        $this.data(_dataKey, (data = new LinkKit($this, options)));
      if (typeof _option === "string" && typeof data[_option] === "function") data[_option](_params);
    });
  }

  window.LinkKit = LinkKit;
  $.fn.linkkit = Plugin;
  $.fn.linkkit.Constructor = LinkKit;

  // FrameWork에 등록
  FrameWorkPlus.add("data-link-kit", "linkkit");
})(jQuery);


/**
 *  data-line-kit
 */
(function ($) {
  "use strict";

  var LineKitUtil = LineKitUtil || (function() {
    return {
      check: function(_$m) {
        let t = false;

        utilx.check$(_$m).linekit("check", function(_b) {
          t = _b;
        });
        return t;
      },
      getValue: function(_$m) {
        let t = [];
        utilx.check$(_$m).linekit("getValue", function(_a) {
          if(_a != null && _a.length > 0) {
            for(let i=0; i<_a.length; ++i) {
              let p = _a[i].split(",");
              for(let j=0;j<p.length;++j) p[j]=parseInt(p[j])+1;
              t.push(p.join(","));
            }
          }
        });
        return t;
      }
    }
  })();

  var LineKit = LineKit || (function () {
    const __pre = "linekit";
    const _C = {
      wrap: `.${__pre}-wrap`,
      answer: `.${__pre}-answer`,
      result: `.${__pre}-result`,
      canvas: `.${__pre}-canvas`,
      area: `.${__pre}-area`,
      dot: `.${__pre}-dot`,

      id: function(_c) {
        return "#"+_c;
      },
      x: function(_key) {
        if (typeof _key !== "string") return _key;
        _key = String(_key).replace(/(^\s*)|(\s*$)/g, "");
        return (String(_key).charAt(0) == "." || String(_key).charAt(0) == "#") ? _key.substring(1) : _key;
      }
    }

    const _M = {
      getDistance: function (_p0, _p1) {
        return Math.sqrt((_p1.x - _p0.x) * (_p1.x - _p0.x) + (_p1.y - _p0.y) * (_p1.y - _p0.y));
      }
    }

    const _E = (function() {
      let isMobile = 'ontouchstart' in window;
      let click = isMobile ? "touchend" : "click";
      let touchstart = isMobile ? "touchstart" : "mousedown";
      let touchmove = isMobile ? "touchmove" : "mousemove";
      let touchend = isMobile ? "touchend" : "mouseup";
  
      return {
        click: click,
        touching: "touching",
        touchstart: touchstart,
        touchmove: touchmove,
        touchend: touchend,
        mouseleave: "mouseleave",

        link: "link",
        success: "success",
        failed: "failed",
        complete: "complete"
      }
    })();

    const _Const = {
      noGroup: -9
    }

    function initModule() {
      const owner = this;

      this.me = $(owner.element);

      owner.isActive = true;

      owner.range = owner.options.range != null ? parseInt(owner.options.range) : 50;
      owner.limit = owner.options.limit != null ? parseFloat(owner.options.limit) : 0;
      owner.color = owner.options.color != null ? owner.options.color : "#000";
      owner.thick = owner.options.thick != null ? utilx.getNumber(owner.options.thick) : 6;
      owner.resultColor = owner.options.resultColor != null ? owner.options.resultColor : "#000";
      owner.resultThick = owner.options.resultThick != null ? utilx.getNumber(owner.options.resultThick) : 6;
      owner.answerColor = owner.options.answerColor != null ? owner.options.answerColor : "#000";
      owner.answerThick = owner.options.answerThick != null ? utilx.getNumber(owner.options.answerThick) : 6;

      const divList = "|";
      const divPair = ",";
      let total = owner.options.total != null ? parseInt(owner.options.total)*2 : 2;
      if(owner.options.list != null) {
        let temp = owner.options.list.split(divList);
        if(temp != null && temp.length > 0) {
          owner.list = [];
          for(let i=0;i<temp.length;++i) {
            const p = temp[i].split(divPair);
            let x=0;
            let y=0;
            if(p != null) {
              if(p.length > 1 && p[1] != null) y=parseFloat(utilx.getNumber(p[1]));
              if(p[0] != null) x=parseFloat(utilx.getNumber(p[0]));
            }
            owner.list.push({x:x,y:y});
          }
          total = owner.list.length;
        }
      }

      if(owner.options.isFree != null) owner.isFree = owner.options.isFree;

      if(owner.options.group != null) {
        let temp = owner.options.group.split(divList);
        if(temp != null && temp.length > 0) {
          owner.groupList = [];
          for(let i=0;i<temp.length;++i) {
            owner.groupList.push(temp[i].split(divPair));
          }
        }

        owner.isFree = true;
      }

      if(owner.options.isMulti != null) {
        owner.isMulti = owner.options.isMulti;
        if(owner.isMulti) owner.isFree = true;
      }

      //solution 처리
      if(owner.options.solution != null) {
        owner.solutionList = [];
        let t = owner.options.solution.indexOf(divList)>=0 ? owner.options.solution.split(divList) : owner.options.solution.split(divPair);
        for(let i=0;i<t.length;++i) {
          if(t[i].indexOf(divPair)>=0) {
            let d = t[i].split(divPair);
            for(let j=0;j<d.length;++j) {
              if(!isNaN(parseInt(d[j])) && parseInt(d[j])>=0) owner.solutionList.push(setValue(i, parseInt(d[j])-1));
            }
          }
          else if(!isNaN(parseInt(t[i])) && parseInt(t[i])>=0) {
            owner.solutionList.push(setValue(i, parseInt(t[i])-1));
          }
        }

        owner.me.data(_Const.solution, owner.solutionList);
      }

      owner.$wrap = $(`<div class="${_C.x(_C.wrap)}"></div>`);
      this.me.append(owner.$wrap);

      owner.$result = $(`<svg class="${_C.x(_C.result)}" xmlns="http://www.w3.org/2000/svg" style="position:absolute;left:0;top:0;width:100%;height:100%;"></svg>`);
      owner.$canvas = $(`<svg class="${_C.x(_C.canvas)}" xmlns="http://www.w3.org/2000/svg" style="position:absolute;left:0;top:0;width:100%;height:100%;"></svg>`);
      owner.$answer = $(`<svg class="${_C.x(_C.answer)}" xmlns="http://www.w3.org/2000/svg" style="position:absolute;left:0;top:0;width:100%;height:100%;"></svg>`);

      owner.$wrap.append(owner.$result);
      owner.$wrap.append(owner.$canvas);
      owner.$wrap.append(owner.$answer);

      let code = `<ul class="${_C.x(_C.area)}" style="position:absolute;left:0;top:0;width:100%;height:100%;box-shadow: 0 0 2px #666 inset;pointer-events: none;">`;
      if(total > 0) {
        for(let i=0;i<total; ++i) {
          code += `<li class="${_C.x(_C.dot)}" style="position:absolute;"><span style="position:absolute;width:20px;height:20px;left:-10px;top:-10px;border-radius:10px;background-color:rgba(256,0,0,0.5);pointer-events: none; font-size:12pt;text-align:center;color:#fff;line-height:1.2;">${i+1}</span></li>`;
        }
      }
      code += `</ul>`;
      owner.$wrap.append($(code));
      
      if(owner.list == null) {
        owner.list = [];
        owner.$wrap.find("ul>li").each(function(_idx, _m) {
          owner.list.push({x:utilx.getNumber($(this).css("left")), y:utilx.getNumber($(this).css("top"))});
        });
      }
      else {
        const $t = owner.$wrap.find("ul>li");
        for(let i=0;i<owner.list.length;++i) {
          if(utilx.exist$($t.eq(i))) {
            $t.eq(i).css({"left": `${owner.list[i].x}px`, "top": `${owner.list[i].y}px`});
          }
        }
      }

      if(!owner.options.test) owner.$wrap.find(_C.area).hide();

      owner.$wrap.on(_E.touchstart, $.proxy(onTouchStart, owner));
      $(window).on(_E.touchmove + _C.wrap, $.proxy(onTouchMove, owner));
      $(window).on(_E.touchend + _C.wrap, $.proxy(onTouchEnd, owner));

      // event handler
      function onTouchStart(e) {
        e.preventDefault();
				e.stopPropagation();

        if(!owner.isActive) return;

        owner.$canvas.children().remove();

        let pageX = e.pageX;
        let pageY = e.pageY;

        if(e.originalEvent.changedTouches) {
          pageX = e.originalEvent.changedTouches[0].clientX;
          pageY = e.originalEvent.changedTouches[0].clientY;
        }

        let moveX = (pageX - owner.me.offset().left) * window.scale;
        let moveY = (pageY - owner.me.offset().top) * window.scale;

        owner.origin = {x:moveX, y:moveY};
        owner.path = createPath.call(owner, owner.$canvas, owner.color, owner.thick);
      }

      function onTouchMove(e) {
        e.preventDefault();
				e.stopPropagation();

        if(owner.origin == null) return;

        let pageX = e.pageX;
        let pageY = e.pageY;

        if(e.originalEvent.changedTouches) {
          pageX = e.originalEvent.changedTouches[0].clientX;
          pageY = e.originalEvent.changedTouches[0].clientY;
        }

        let moveX = (pageX - owner.me.offset().left) * window.scale;
        let moveY = (pageY - owner.me.offset().top) * window.scale;

        owner.path.attr("d", `M ${owner.origin.x} ${owner.origin.y} L ${moveX} ${moveY}`);
      }

      function onTouchEnd(e) {
        e.preventDefault();
				e.stopPropagation();

        if(owner.origin == null) return;

        let pageX = e.pageX;
        let pageY = e.pageY;

        if(e.originalEvent.changedTouches) {
          pageX = e.originalEvent.changedTouches[0].clientX;
          pageY = e.originalEvent.changedTouches[0].clientY;
        }

        if(owner.origin == null) owner.origin = {x:pageX, y:pageY};

        let moveX = (pageX - owner.me.offset().left) * window.scale;
        let moveY = (pageY - owner.me.offset().top) * window.scale;

        if(owner.isFree || owner.solutionList != null) _freedraw(moveX, moveY);
        else {
          if(!_check(moveX, moveY)) owner.me.trigger(_E.failed);
        }

        owner.$canvas.children().remove();
        owner.origin = null;

        /*** local method ***/
        // _check: 정해진 짝에 연결되었는지 판정
        function _check(_moveX, _moveY) {
          let isOK = false;

          for(let i=0; i<owner.list.length; ++i) {
            // origin 비교
            if(_M.getDistance(owner.list[i], owner.origin) <= owner.range) {
              const j=i%2==0?i+1:i-1;
              const p = {x:_moveX, y:_moveY};
              // 끝점 비교
              if(_M.getDistance(owner.list[j], p) <= owner.range) {
                if(_M.getDistance(owner.list[i], owner.list[j])/_M.getDistance(owner.origin, p) >= owner.limit) {
                  isOK = true;
                  // 성공 : answer로 이전
                  if(owner.checkList == null) owner.checkList = [];
                  // 중복 처리 방지
                  if(!(i<owner.checkList.length && owner.checkList[i] && j<owner.checkList.length && owner.checkList[j])) {
                    let path = createPath.call(owner, owner.$result, owner.resultColor, owner.resultThick);
                    path.attr("d", `M ${owner.list[i].x} ${owner.list[i].y} L ${owner.list[j].x} ${owner.list[j].y}`);
  
                    owner.checkList[i] = owner.checkList[j] = true;
                    owner.me.trigger(_E.success, Math.floor(i/2)+1);
                    if(owner.checkList.length == owner.list.length) {
                      let perfect = true;
                      for(let k=0; k<owner.checkList.length; ++k) {
                        if(!owner.checkList[k]) perfect = false;
                      }
  
                      if(perfect) {
                        owner.isActive = false;
                        owner.me.trigger(_E.complete);
                      }
                    }
                  }
                  //owner.$canvas.children().remove();
                  
                  break;
                }
              }
            }
          }

          return isOK;
        }

        // _freedraw: 전체 점 중에 연결되었는지 판정
        function _freedraw(_moveX, _moveY) {
          for(let i=0; i<owner.list.length; ++i) {
            // origin 비교
            if(_M.getDistance(owner.list[i], owner.origin) <= owner.range) {
              let group = _getGroup(i, owner.groupList);
              for(let j=0; j<owner.list.length; ++j) {
                let isSameGroup = (group != _Const.noGroup && group == _getGroup(j, owner.groupList));
                if(i!=j && !isSameGroup) {
                  const p = {x:_moveX, y:_moveY};
                  // 끝점 비교
                  if(_M.getDistance(owner.list[j], p) <= owner.range) {
                    if(_M.getDistance(owner.list[i], owner.list[j])/_M.getDistance(owner.origin, p) >= owner.limit) {
                      // 성공 : result로 이전
                      if(owner.checkList == null) owner.checkList = [];
                      // 중복 처리 방지
                      // 다중 연결 허용
                      if(owner.isMulti) {
                        if(!_inCheckList(i, j, owner.checkList)) {
                          let path = createPath.call(owner, owner.$result, owner.resultColor, owner.resultThick);
                          path.attr("d", `M ${owner.list[i].x} ${owner.list[i].y} L ${owner.list[j].x} ${owner.list[j].y}`);
  
                          owner.checkList.push(setValue(i, j));
                        }
                      }
                      // 단일 연결
                      else {
                        let isIt = false;

                        // 이미 그어진 선이라면 제거
                        if(owner.checkList != null && owner.checkList.length > 0) {
                          for(let k=owner.checkList.length-1;k>=0;--k) {
                            let m = owner.checkList[k].split(",");
                            if(i == m[0] || i == m[1] || j == m[0] || j == m[1]) {
                              let t = [];
                              for(let n=0;n<owner.checkList.length;++n) {
                                if(n != k) t.push(owner.checkList[n]);
                              }
                              owner.checkList = t;
                              isIt = true;
                            }
                          }
                        }

                        if(isIt) {
                          if(utilx.exist$(owner.$result)) owner.$result.children().remove();
                          owner.checkList.push(setValue(i, j));

                          setTimeout(function() {
                            for(let k=0;k<owner.checkList.length;++k) {
                              let t = owner.checkList[k].split(",");
                              let a = owner.list[parseInt(t[0])];
                              let b = owner.list[parseInt(t[1])];
                              let path = createPath.call(owner, owner.$result, owner.resultColor, owner.resultThick);
                              path.attr("d", `M ${a.x} ${a.y} L ${b.x} ${b.y}`);
                            }
                          }, 0);
                        }
                        else {
                          let path = createPath.call(owner, owner.$result, owner.resultColor, owner.resultThick);
                          path.attr("d", `M ${owner.list[i].x} ${owner.list[i].y} L ${owner.list[j].x} ${owner.list[j].y}`);

                          owner.checkList.push(setValue(i, j));
                        }
                      }

                      owner.me.trigger(_E.link);
                      
                      return;
                    }
                  }
                }
              }
            }
          }
        }

        // _getGroup: groupList에서 속한 그룹값
        function _getGroup(_i, _list) {
          if(_list == null || _list.length <= 0) return _Const.noGroup;
          for(let i=0;i<_list.length;++i) {
            if(_list[i]!=null && _list[i].length>0) {
              if(Array.isArray(_list[i])) {
                for(let j=0;j<_list[i].length;++j) {
                  if(parseInt(_list[i][j]) == parseInt(_i+1)) return i;
                }
              }
              else if(!isNaN(_list[i]) && parseInt(_list[i]) == parseInt(_i+1)) return i;
            }
          }
          return -1;
        }

        // _inCheckList: isFree에서 중복목록에 있는지 여부
        function _inCheckList(_i, _j, _list) {
          if(_list == null || _list.length <= 0) return false;
          if(_i == _j) return false;
          const value = setValue(_i, _j);
          for(let i=0;i<_list.length;++i) if(_list[i] == value) return true;
          return false;
        }
      }
    }

    function reset() {
      this.isActive = true;
      this.origin = null;
      this.checkList = [];
      if(utilx.exist$(this.$answer)) this.$answer.children().remove();
      if(utilx.exist$(this.$result)) this.$result.children().remove();
      if(utilx.exist$(this.$canvas)) this.$canvas.children().remove();
    }

    function check() {
      const owner = this;

      if(owner.solutionList == null || owner.solutionList.length <= 0) return true;
      if(owner.checkList == null || owner.checkList.length != owner.solutionList.length) return false;

      let t = [...owner.checkList];

      for(let i=0;i<owner.solutionList.length;++i) {
        let gotIt = false;
        for(let j=t.length-1;j>=0;--j) {
          if(owner.solutionList[i] == t[j]) {
            gotIt = true;
            t.slice(0, j).concat(t.slice(j + 1));
            break;
          }
        }
        if(gotIt == false) return false;
      }
      
      return true;
    }

    function showAnswer() {
      const owner = this;

      if(utilx.exist$(owner.$answer)) owner.$answer.children().remove();

      if(owner.list != null && owner.list.length > 0) {
        // 별도의 solution 설정
        if(owner.solutionList != null && owner.solutionList.length > 0) {
          for(let i=0;i<owner.solutionList.length;++i) {
            if(owner.solutionList[i] != null) {
              let t = owner.solutionList[i].split(",");
              if(t!=null && t.length>=2
                && !isNaN(t[0]) && owner.list.length > t[0] && owner.list[t[0]] != null
                && !isNaN(t[1]) && owner.list.length > t[1] && owner.list[t[1]] != null
              ) {
                let a = owner.list[t[0]];
                let b = owner.list[t[1]];
                let path = createPath.call(owner, owner.$answer, owner.answerColor, owner.answerThick);
                path.attr("d", `M ${a.x} ${a.y} L ${b.x} ${b.y}`);
              }
            }
          }
        }
        // 순서대로 처리
        else {
          for(let i=0;i<owner.list.length;i+=2) {
            if(i < owner.list.length && owner.list[i] != null && i+1 < owner.list.length && owner.list[i+1] != null) {
              let path = createPath.call(owner, owner.$answer, owner.answerColor, owner.answerThick);
              path.attr("d", `M ${owner.list[i].x} ${owner.list[i].y} L ${owner.list[i+1].x} ${owner.list[i+1].y}`);
            }
          }
        }
      }
    }

    // inner method
    // setValue: isFree에서 값 조성
    function setValue(_i, _j) {
      return _i<_j ? `${_i},${_j}` : `${_j},${_i}`;
    }

    // createPath
    function createPath(_$m, _color, _thick) {
      let path = $(document.createElementNS('http://www.w3.org/2000/svg', 'path'));
      path.attr("stroke", _color).attr("stroke-width", _thick).attr("stroke-linecap", "round");
      _$m.append(path);
      return path;
    }

    return BaseUI.extend({
      init: function (element, options) {
        this._super(element, options);
        initModule.call(this);
      },
      destroy: function() {
        this.$wrap.off(_E.touchstart);
        $(FrameWork.wrapElement).off(click);
        if(this._super) this._super();
      },
      reset: reset,
      showAnswer: showAnswer,
      getValue: function(_f) {
        if(typeof _f === "function") _f(this.checkList);
      },
      check: function(_f) {
        if(typeof _f === "function") _f(check.call(this));
      }
    });

  })();

  LineKit.DEFAULT = {
    test: false,
    color: "#0066cc",
    thick: 6,
    total: 1,
    resultColor: "#0066cc",
    resultThick: 6,
    answerColor: "#0066cc",
    answerThick: 6,
    range: 50,
    limit: 0.8,
    isMulti: false
  };
  LineKit.selector = "line-kit";

  function Plugin(_option, _params) {
    let _dataKey = LineKit.selector;

    return this.each(function () {
      var $this = $(this);
      var data = $this.data(_dataKey);
      var options = $.extend(
        {},
        LineKit.DEFAULT,
        typeof _option == "object" && _option
      );

      if (!data || typeof data == "string")
        $this.data(_dataKey, (data = new LineKit($this, options)));
      if (typeof _option === "string" && typeof data[_option] === "function") data[_option](_params);
    });
  }

  window.LineKitUtil = LineKitUtil;
  window.LineKit = LineKit;
  $.fn.linekit = Plugin;
  $.fn.linekit.Constructor = LineKit

  // FrameWork에 등록
  FrameWorkPlus.add("data-line-kit", "linekit");
})(jQuery);




/**
 *  data-viewimage-kit
 */
(function ($) {
  "use strict";

  var ViewImageKit = ViewImageKit || (function () {
    const __pre = "viewimagekit";
    const _C = {
      base: `#p_std`,
      wrap: `.${__pre}-wrap`,
      move_wrap: `.${__pre}-move-wrap`,
      image: `.${__pre}-image`,

      range_wrap: `.range-wrap`,
      btn_down: `.btn-down`,
      btn_up: `.btn-up`,
      zoom_range: `.zoom-range`,

      btn_close: `.btn-close`,

      id: function(_c) {
        return "#"+_c;
      },
      x: function(_key) {
        if (typeof _key !== "string") return _key;
        _key = String(_key).replace(/(^\s*)|(\s*$)/g, "");
        return (String(_key).charAt(0) == "." || String(_key).charAt(0) == "#") ? _key.substring(1) : _key;
      }
    }

    const _E = (function() {
      let isMobile = 'ontouchstart' in window;
      let click = isMobile ? "touchend" : "click";
      let touchstart = isMobile ? "touchstart" : "mousedown";
      let touchmove = isMobile ? "touchmove" : "mousemove";
      let touchend = isMobile ? "touchend" : "mouseup";

      return {
        click: click,
        touching: "touching",
        touchstart: touchstart,
        touchmove: touchmove,
        touchend: touchend,
        mousewheel : "mousewheel",
        mouseleave: "mouseleave",

        change: "change"
      }
    })();

    const _Z = (function() {
      let _$base;
      let _$wrap;
      let _$moveWrap;
      let _$image;
      let _$range;

      let max = 3;
      let viewWidth = 0;
      let viewHeight = 0;

      let enable = true;
      let isDrag = false;

      function $base() {
        return utilx.check$(utilx.exist$(_$base) ? _$base : _C.base);
      }
      function $moveWrap() {
        return utilx.exist$(_$moveWrap) ? utilx.check$(_$moveWrap) : $(_C.move_wrap, $base());
      }
      function $image() {
        return utilx.exist$(_$image) ? utilx.check$(_$image) : $(_C.image, $base());
      }
      function $range() {
        return utilx.exist$(_$range) ? utilx.check$(_$range) : $(_C.zoom_range, $base());
      }

      function initDrag(_$m) {
        _$wrap = _$m;
        _$wrap.off(_E.mousewheel).on(_E.mousewheel, onWheelZoom);
        _$moveWrap = _$m.find(_C.move_wrap);
        $moveWrap().off(_E.touchstart).on(_E.touchstart, onTouchStart);
      }

      function onTouchStart(e) {
        if(!enable) return;

        isDrag = true;

        let w = $image().width()*_Z.scale();
        let h = $image().height()*_Z.scale();
        let f = window.scale;

        // 드래그 가용 범위
        let xx = viewWidth - w;
        let yy = viewHeight - h;

        // 임의로 위치값 보정
        let x0 = xx < 0 ? (function(_v) { const t = xx; xx = _v; return t; })(0) : 0;
        let y0 = yy < 0 ? (function(_v) { const t = yy; yy = _v; return t; })(0) : 0;

        // 마우스 클릭 위치에서 div의 현재 위치를 뺀 값 계산
        const offsetX = (e.clientX - $moveWrap().offset().left);
        const offsetY = (e.clientY - $moveWrap().offset().top);

        // 드래그 중일 때 마우스 이동 이벤트 핸들러
        _$wrap.off(_E.touchmove).on(_E.touchmove, function (e) {
          if (isDrag) {
            let dx = (e.clientX - offsetX - (_$wrap.offset().left))*f;
            let dy = (e.clientY - offsetY - (_$wrap.offset().top))*f;
            let gx = w/2;
            let gy = h/2;

            if(dx < x0 + gx) dx = x0 + gx;
            if(dx > xx + gx) dx = xx + gx;
            if(dy < y0 + gy) dy = y0 + gy;
            if(dy > yy + gy) dy = yy + gy;

            // 드래그 중인 경우 div 위치 업데이트
            if(_Z.overX()) $moveWrap().css({left: `${dx}px`});
            if(_Z.overY()) $moveWrap().css({top: `${dy}px`});
          }
        });

        // 드래그 종료 이벤트 핸들러
        $(document).on(_E.touchend, onTouchEnd);
        $(document).on(_E.mouseleave, onTouchEnd);
      }

      function onTouchEnd(e) {
        isDrag = false;
        
        // 이벤트 리스너 제거
        if(_$wrap != null) _$wrap.off(_E.touchmove);
        $(document).off(_E.touchend);
      }

      function onWheelZoom(e) {
        const delta = 0.1;
        let v = (_Z.value() + (e.originalEvent.deltaY < 0 ? delta : 0 - delta));

        if(v<0) v=0;
        if(v>1) v=1;
        _$range.attr("data-value", v);
        _Z.zoom(v);
      }

      return {
        // elements
        setBase: function(_$m) { _$base = utilx.check$(_$m); },
        setImage: function(_$m) { _$image = utilx.check$(_$m) },
        setRange: function(_$m) {
          _$range = $(_C.zoom_range, _$m);
          $range().on(_E.change, function(e, _v) {
            _Z.zoom(_v);
          });
          $(_C.btn_up, _$m).on(_E.click, function(e) {
            let v = Math.floor((max-1) * _Z.value()) + 1;
            if(v<=max-1) {
              $range().attr("data-value", v/(max-1));
              _Z.tween(v/(max-1));
            }
          });
          $(_C.btn_down, _$m).on(_E.click, function(e) {
            let v = Math.ceil((max-1) * _Z.value()) - 1;
            if(v>=0) {
              $range().attr("data-value", v/(max-1));
              _Z.tween(v/(max-1));
            }
          });
        },

        // variables
        setMax: function(_v) { max = _v; },
        setViewWidth: function(_v) { viewWidth = _v; },
        setViewHeight: function(_v) { viewHeight = _v },
        setEnable: function(_b) { enable = _b; },

        // methods
        init: function(_$wrap, _$base) {
          if(_$base != null) _$base = utilx.check$(_$base);
          if(_$wrap != null) initDrag(_$wrap);
        },
        zoom: function(_v) {
          TweenMax.set($image(), {scale: 1 + (max-1)*_v});
          if(!(_Z.overX() && _Z.overY())) $moveWrap().css({ left: "50%", top: "50%" });
        },
        tween: function(_v) {
          const t = 0.2;
          TweenMax.to($moveWrap(), t, { left: "50%", top: "50%" });
          TweenMax.to($image(), t, { scale: 1 + (max-1)*_v });
        },
        value: function() {
          let v = parseFloat($range().attr("data-value"));
          return isNaN(v) ? 0 : v;
        },
        scale: function() {
          return 1 + (max-1)*_Z.value();
        },
        overX: function() {
          return viewWidth < $image().width()*_Z.scale();
        },
        overY: function() {
          return viewHeight < $image().height()*_Z.scale();
        },
        getSize: function(_w, _h) {
          let w = 0;
          let h = 0;
  
          if(viewWidth/viewHeight > _w/_h) {
            w = _w*viewHeight/_h;
            h = viewHeight;
          }
          else {
            w = viewWidth;
            h = _h*viewWidth/_w;
          }
  
          return { "width": Math.ceil(w), "height": Math.ceil(h) };
        },

        destroy: function() {
          if($moveWrap() != null) $moveWrap().off(_E.touchstart, onTouchStart);
          if(_$wrap != null) _$wrap.off(_E.mousewheel, onWheelZoom);

          if(_$wrap != null) _$wrap.off(_E.touchmove);
          $(document).off(_E.touchend, onTouchEnd);
          $(document).off(_E.mouseleave, onTouchEnd);
        }
      }
    })();
    
    function initModule() {
      const owner = this;

      this.term = 100;

      this.me = $(owner.element);
      this.$base = utilx.check$(owner.options.base != null ? owner.options.base : _C.base);
      this.src = owner.options.src != null ? utilx.trim(owner.options.src) : "";

      if(!utilx.exist$($(_C.wrap, owner.$base))) {
        owner.$base.append(_build());
        owner.$wrap = $(_C.wrap, owner.$base).hide();
        
        _Z.setMax(owner.options.max != null ? parseInt(owner.options.max) : 3);
        _Z.setViewWidth(owner.options.width != null ? parseInt(owner.options.width) : 1762);
        _Z.setViewHeight(owner.options.height != null ? parseInt(owner.options.height) : 990);
        _Z.init(owner.$wrap, owner.$base);
        _Z.setRange($(_C.range_wrap, owner.$base));

        // event handler
        $(_C.btn_close, owner.$base).off(_E.click).on(_E.click, function(e) {
          close.call(owner);
        });
      }

      load.call(owner, owner.src)
      .then((_img) => {
        _img.width = 1;
        _img.height = 1;
        owner.$base.append(_img);
      })
      .catch((err) => {});

      // event handler
      this.me.off(_E.click).on(_E.click, function(e) {
        open.call(owner, owner.src);
      });

      // inner method
      function _build() {
        let code = `<div class="${_C.x(_C.wrap)}">`;
        code += `<div class="${_C.x(_C.move_wrap)}"><div class="${_C.x(_C.image)}"></div></div>`;
        // code += `<div class="${_C.x(_C.range_wrap)}">`;
        // code += `<button class="${_C.x(_C.btn_down)}" title="작게"></button>`;
        // code += `<div class="${_C.x(_C.zoom_range)} range-slider hor" data-range-slider="arrow: 'left'; min: 0; max: 1;">`;
        // code += `<div class="line"></div><div class="bar"></div>`;
        // code += `</div>`;
        // code += `<button class="${_C.x(_C.btn_up)}" title="크게"></button>`;
        // code += `</div>`;
        code += `<button class="${_C.x(_C.btn_close)}" title="닫기"></button>`;
        code += `</div>`;

        return code;
      }
    }

    function open(_src) {
      const owner = this;

      load.call(owner, owner.src)
      .then((_img) => {
        let o = _Z.getSize(_img.width, _img.height);
        $(_C.image, owner.$base).css({
          "background": `url('${owner.src}') no-repeat center/contain`,
          "width": `${o.width}px`,
          "height": `${o.height}px`,
          "left": `${0-o.width/2}px`,
          "top": `${0-o.height/2}px`
        });

        $(_C.wrap, owner.$base).fadeIn(owner.term);
      })
      .catch((err) => {});
    }

    function close() {
      const owner = this;
      $(_C.wrap, owner.$base).fadeOut(owner.term);
    }

    function load(_src) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = (e) => {
          resolve(img);
        };
        img.onerror = (error) => {
          reject(error);
        };
        img.src = _src;
      });
    }

    return BaseUI.extend({
      init: function (element, options) {
        this._super(element, options);
        initModule.call(this);
      },
      destroy: function() {
        _Z.destroy();

        $(FrameWork.wrapElement).off(click);
        if(this._super) this._super();
      },
      reset: function() {},
      open: open,
      close: close
    });
  })();

  ViewImageKit.DEFAULT = {
    base: null,
    width: 1762,
    height: 990,
    max: 3
  };
  ViewImageKit.selector = "viewimage-kit";

  function Plugin(_option, _params) {
    let _dataKey = LineKit.selector;

    return this.each(function () {
      var $this = $(this);
      var data = $this.data(_dataKey);
      var options = $.extend(
          {},
          ViewImageKit.DEFAULT,
          typeof _option == "object" && _option
      );

      if (!data || typeof data == "string")
        $this.data(_dataKey, (data = new ViewImageKit($this, options)));
      if (typeof _option === "string" && typeof data[_option] === "function") data[_option](_params);
    });
  }

  window.ViewImageKit = ViewImageKit;
  $.fn.viewimagekit = Plugin;
  $.fn.viewimagekit.Constructor = ViewImageKit;

  // FrameWork에 등록
  FrameWorkPlus.add("data-viewimage-kit", "viewimagekit");
})(jQuery);