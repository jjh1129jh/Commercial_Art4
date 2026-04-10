/************************************ */
/*** game (with game_v2.js) ********* */
/************************************ */

let path = "";
let titleList = [];
let pageList = [];

$("#page_std").ready(function(){
  let session = getParameters("sess");

  $("#page_std").addClass(session);
  initIndex(session);
  $("#p_std").hide();

  $("#std_judge .o").hide();
  $("#std_judge .x").hide();

  // audioControl 초기화
  $("#page_std").find("*[data-audio-control]").each(function() {
    $(this).audioControl(toObject($(this).attr("data-audio-control")));
  });

  // preload
  preload("./images/timer_bar.gif");
  preload("./images/tab01.png");
  for(let i=1;i<10;++i) { preload(`./images/tab${utilx.pad(i + 1, 2)}_on.png`); };

  // event
  // 닫기 버튼 구현
  $("#page_std>header .close").on("click", function (e) {
    parent.Ui.resetIframe();
    fxClick();
  });
});

// index
function initIndex(session) {
  const $panel = $("#p_index>div.panel");
  const $title = $("#p_index>div.panel .title");
  const total = 6;

  switch (session) {
    case "mat31":
      path = "book_31/";
      break;

    case "mat32":
      path = "book_32/";
      break;

    case "mat41":
      path = "book_41/";
      break;

    case "mat42":
      path = "book_42/";
      break;
  }

  pageList = [];
  for (let i = 0; i < total; ++i) pageList.push(`${utilx.pad(i + 1, 3)}.html`);

  // animation
  $panel.hide();
  TweenMax.set($title, { y: -30, alpha: 0 });

  setTimeout( function() {
    let $title = $panel.find(".title");
    $panel.show();
    TweenMax.set($panel, { scale: 0.1 });
    TweenMax.to($panel, 0.3, { scale: 1, ease: Back.easeOut });
    TweenMax.to($title, 0.3, { y: 0, alpha: 1, delay: 0.5, ease: Sine.easeOut });

    $("#fx-intro").audioControl("play");
  }, 500);

  // index: 페이지 불러오기
  $("ul.list>li", $panel).on("click", function (e) {
    const id = parseInt($(this).attr("data-idx")) - 1;
    if (game != null) game.destroy();

    $("#fx-intro").audioControl("stop");

    $("#p_std").removeClass();
    $("#p_std").addClass(`chap${id + 1}`);

    setTimeout(function () {
      $("#p_index").hide();
      $("#p_std").show();
      buildGame(id);
    }, 0);

    fxClick();
  });
}

function buildGame(_id) {
  // IMPORTANT : 순서 주의!
  pageManager.load(`./${path}${pageList[_id]}`, "#p_std", () => {
    const $con = $(".con_contents");

    // FrameWork 처리: Framework 내에 포함되지 않아서 자동으로 Framework이 초기화되지 않는 환경에서 사용. 프로그램적으로 개체를 생성하기 전에 적용하여 코드로 생성한 개체 먼저 처리. "videoControl"이 프로그램적으로 추가되어 FrameWork.start()를 하면 페이지를 바꿀 때 꼬이는 문제 때문에 사용
    game.initFramework($con);
    //game.init($con, gameData[_id]);
    game.init($con);
    setTimeout( function() { game.setMode(1); }, 0 );

    // event
    // 페이지 처리
    $con.off("mode").on("mode", function(e, _mode) {
      let code = "";
      let total = 10;

      switch(_mode) {
        case "game" :
          // .tab
          $("#p_std .con_contents #game .tab").empty();
          
          code = "<ul>";
          for(let i=0;i<total;++i) {
            code += `<li>${i+1}</li>`;
          }
          code += "</ul>";
          $("#p_std .con_contents #game .tab").append(code);
          setTab(0);

          break;

      }
    });

    $con.off("quiz").on("quiz", function (e, _id) {
      offFX();
      $("#fx-timer").audioControl("play");
      //$("#game .timer-fx", $con).hide();
      $("#game .timer.bar .bar", $con).removeClass("alarm");

      setTab(_id);
      $("#game .jsmun .btn_area .btn_next").hide();
      $("#game .jsmun .btn_area .btn_check").show();

      $("#std_judge .o").hide();
      $("#std_judge .x").hide();
    });

    // 퀴즈 정답 보이기
    $("#game .jsmun .btn_area .btn_check").off("click").on("click", function(e) {
      check();
    });

    // 다시 시작하기
    $("#game .bg .btns .btn_restart").off("click").on("click", function(e) {
      let id = utilx.getNumber($("#p_std").attr("class"));
      if (game != null) game.destroy();

      $("#std_judge .o").hide();
      $("#std_judge .x").hide();

      setTimeout(function () {
        buildGame(id-1);
      }, 0);

      offFX();
    });

    // 처음으로
    $("#game .bg .btns .btn_index").off("click").on("click", function(e) {
      $("#p_index").show();
      $("#p_std").hide();
      $("#p_std").empty();
      
      $("#std_judge .o").hide();
      $("#std_judge .x").hide();

      offFX();
    });

    // 타이머 제어
    $("#game", $con).on("ontime", function(e, _t) {
      const p = 12.0;
      const limit = 15;
      const $text = $(this).find(".timer-fx .text");
      const $bar = $(this).find(".timer.bar .bar");

      $text.html(limit-Math.floor(_t));

      if(_t>=limit) {
        check();
        return;
      }

      if(_t > p) {
        if(!$bar.hasClass("alarm")) {
          $bar.addClass("alarm");
        }
      }
    });
  });
}

function setTab(_id) {
  $("#game .tab ul>li").each(function(_idx, _m) {
    _idx == _id ? $(this).addClass("on") : $(this).removeClass("on");
  });
}

function check() {
  game.check();

  $("#fx-timer").audioControl("stop");

  if(quizUtil.getAnswer(game.thisQuiz()) == "1") {
    $m = $("#std_judge .o");
    $("#std_judge .x").hide();
    $("#fx-correct").audioControl("play");
  }
  else {
    $m = $("#std_judge .x");
    $("#std_judge .o").hide();
    $("#fx-wrong").audioControl("play");
  }

  $m.show();
  TweenMax.set($m, { scale: 0.1 });
  TweenMax.to($m, 0.3, { scale: 1, ease: Back.easeOut });

  $("#game .jsmun .btn_area .btn_check").hide();
  if(game.quizCount() < $(".jsmun ul.levelLayer>li").length-1) $("#game .jsmun .btn_area .btn_next").show();
}

function offFX() {
  $("#fx-correct").audioControl("stop");
  $("#fx-wrong").audioControl("stop");
  $("#fx-timer").audioControl("stop");
  $("#fx-timer").audioControl("stop");
}

// utilities
function getParameters(paramName) {
  // 현재 URL 가져오기
  const url = location.href;

  // get 파라미터 값을 가져올 수 있는 ? 를 기점으로 slice 한 후 split 으로 나눔
  const parameters = url.slice(url.indexOf("?") + 1, url.length).split("&");

  // 나누어진 값의 비교를 통해 paramName 으로 요청된 데이터의 값만 return
  for (let i = 0; i < parameters.length; ++i) {
    const varName = parameters[i].split("=")[0];
    if (varName.toUpperCase() == paramName.toUpperCase()) {
      return decodeURIComponent(parameters[i].split("=")[1]);
    }
  }
}

function toObject (_s) {
  let styles = _s.split(";");
  if(styles[styles.length-1].split(':').length < 2) styles = styles.slice(0, styles.length-1);
  if(styles.length == 0){
      return {};
  }
  var json = "{ ";
  for(var i = 0; i<styles.length; i++)
  {
      var s = styles[i].split(':');
      s = [s.shift(), s.join(':')];
      var name = $.trim(s[0]);
      var val = $.trim(s[1]);
      if(val[1] == "$"){
          var v = val.replace("$", "").replace(/'/g, "");
          if(FrameWork.activity[v]){
              val = JSON.stringify(FrameWork.activity[v]);
          }
      }
      if(i < styles.length-1) {
          
          json += '"' + name +'" : ' + val.replace(/'/g, "\"") + ", ";
      } else {
          json += '"' + name +'" : ' + val.replace(/'/g, "\"") + " }";
      }
  }
  try{
      var obj = $.parseJSON(json);
  } catch(e) {
      console.error("잘못된 옵션 형식. 옵션값이 제대로 들어가 있는지 확인해주세요.");
  }
  return obj;
}

function fxClick() {
  $("#fx-click").audioControl("play");
}

function preload(_url) {
  try {
    let img = new Image();
    img.src = _url;
    img.width = 1;
    img.height = 1;

    img.onload = function(e){
      $("#page_std>.preload").append(img);
    };
    img.onerror = function(e){};
  }
  catch(err) {}
}