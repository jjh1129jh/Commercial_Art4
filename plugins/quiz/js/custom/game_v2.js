/************************************ */
/*** game *************************** */
/************************************ */

var game;
var gameTimer;
var quizUtil;

(function ($) {
  "use strict"

  let gameWrap;
  let quizDummy, quizCheckbox, quizInput;
  let aniVideo;
  let _X, timerUtil, timerWrap;

  const _q_type = (function() {
    const types = ["data-quiz-dummy", "data-quiz-checkbox", "data-quiz-input"];

    function hasIt(_$m, _type) {
      _$m = _X.check$(_$m);

      if(_X.exist$(_$m)) {
        if(_type != null) {
          if(_$m.hasAttr$(_type)) return true;
          else return _X.exist$(_$m.find(`*[${_type}]`));
        }
        else {
          for(let k in types) {
            if(_$m.hasAttr$(types[k])) return true;
            else return _X.exist$(_$m.find(`*[${types[k]}]`));
          }
        }
      }
      return false;
    }

    function getIt(_$m, _type) {
      _$m = _X.check$(_$m);

      if(_type == null) _type = getType.call(this, _$m);
      if(_type == null) return null;
      
      if(hasIt.call(this, _$m, _type)) {
        return (_$m.hasAttr$(_type)) ?  _$m : _$m.find(`*[${_type}]`);
      }
      return null;
    }

    function getType(_$m) {
      _$m = _X.check$(_$m);

      if(_X.exist$(_$m)) {
        for(let k in types) {
          if(hasIt.call(this, _$m, types[k])) return types[k];
        }
      }
      return null;
    }

    function hasMethod(_type, _method) {
      let t = [];
      switch(_type) {
        case types[0]: t = ["reset", "destroy", "check", "showAnswer", "getValue", "getAnswer", "setDisable"];
        break;

        case types[1]: t = ["reset", "destroy", "check", "showAnswer", "getValue", "getAnswer", "setDisable"];
        break;
        
        case types[2]: t = ["reset", "destroy", "check", "showAnswer", "getValue", "getAnswer", "setDisable", "setFocus"];
        break;

        default:;
      }
      return t.length > 0 && t.includes(_method);
    }

    return {
      types: types,
      dummy: types[0],
      checkbox: types[1],
      input: types[2],

      hasIt: hasIt,
      getIt: getIt,
      do: function(_$m, _type, _method, _o) {
        _$m = _X.check$(_$m);

        if(_type == null || _type == "") _type = getType.call(this, _$m);

        if(hasIt.call(this, _$m, _type)) {
          switch(_type) {
            case types[0] :
              if(hasMethod.call(this, _type, _method)) {
                getIt.call(this, _$m, _type).quizDummy(_method, _o);
                return true;
              }
              break;

            case types[1] :
              if(hasMethod.call(this, _type, _method)) {
                getIt.call(this, _$m, _type).quizCheckbox(_method, _o);
                return true;
              }
              break;
              
            case types[2] :
              if(hasMethod.call(this, _type, _method)) {
                getIt.call(this, _$m, _type).quizInput(_method, _o);
                return true;
              }
              break;

            default:;
          }
        }

        return false;
      }
    }
    
  })();

  const _ani_type = {
    video: "data-video-control",
    sequence: "data-sequence",
    p5: "data-p5play"
  }

  const _E = (function() {
    let isMobile = 'ontouchstart' in window;
    let click = isMobile ? "touchend" : "click";

    return {
      click: click,
      check: "check",
      active: "active",

      mode: "mode",
      quiz: "quiz",
      select: "select",
      o: "o",
      x: "x",
      ime: "ime",

      section: "section",
      finish: "finish"
    }
  })();

  gameWrap = gameWrap || (function() {
    const _C = {
      _intro: "#intro",
      _game: "#game",
      _ending: "#ending",
      
      bg: ".bg",
      bgArea: ".area",
      btn_area: ".btn_area",

      tab: ".tab",
      gameLayer: ".gameLayer",
      levelLayer: ".levelLayer",
      quizLayer: ".quizLayer",
      jsmun: ".jsmun",
      btnCheck: ".btn_ans",
      btnNext: ".btn_next",
      quizTitle: "h1",
      quizEx: ".ex",
      quizAutoBody: ".img",
      quizManualBody: ".content",

      ani: ".ani",
      aniQuiz: ".q",
      aniO: ".o",
      aniX: ".x",

      reGame: ".reGame",
      nextGame: ".nextGame",
  
      active: ".active",
      on: ".on",

      _bg_video: function(_name) {
        return `game-bg-video-${_name}`;
      },
  
      x: function(_key) {
        if (typeof _key !== "string") return _key;
        _key = String(_key).replace(/(^\s*)|(\s*$)/g, "");
        return (String(_key).charAt(0) == "." || String(_key).charAt(0) == "#") ? _key.substring(1) : _key;
      },
    }

    const _mode = {
      intro: "intro",
      game: "game",
      end: "end",
      unknown: "unknown"
    }

    let _path = {
      video: "page/mp4/",
      image: "/page/img/"
    }

    let $wrap, $intro, $end, $game;
    let $quiz, $quizTitle, $quizBody, $thisQuiz, $btnCheck, $btnNext, $quizEx, $levelTab;
    let $btnRestart, $btnNextLevel;
    let bg = {};
    let resetList = [];
    let introData, endData, dataList, indexList;

    let frameworks = [
      { key: "data-p5play", fn: "p5play" },
      { key: "data-quiz-dummy", fn: "quizDummy" },
      { key: "data-quiz-checkbox", fn: "quizCheckbox" },
      { key: "data-quiz-input", fn: "quizInput" },
      { key: "data-audio-control", fn: "audioControl" },
      { key: "data-video-control", fn: "videoControl" }
    ];

    /********** config **********/
    // timer 사용 여부
    let useTimer = true;
    // timer 제한 시간
    let timerLimit = 15;
    // 도전
    let tryLimit = 1;
    // 객관식 선택 즉시 채점 여부
    let isQuick = true;
    // 애니 후 다음 문제로 자동 이동: data에서 조정 가능
    let autoNext = false;
    // 다음 문제 자동 이동 기다리는 시간: p5 없는 경우
    let autoNextDuration = 500;
    // random인지 여부
    let isRandom = true;
  
    /********** variables **********/
    // 모드: 인트로, 게임, 마무리
    let modeID = 0;
    // 게임 내 퀴즈 레벨
    let level = 0;
    // 퀴즈 모듈
    let quiz;
    // 퀴즈 순번
    let quizCount = 0;
    // 사용자 시도 횟수
    let tryCount = 0;

    // 퀴즈 자동 생성
    let isAutoBuild = false;
    // 성적표
    let report = [];
  
    const MODE_INTRO = 0;
    const MODE_GAME = 1;
    const MODE_END = 9;

    const TYPE_DUMMY = "dummy";
    const TYPE_CHECK = "qCheck";
    const TYPE_INPUT = "input";
  
    function initModule(_$wrap, _data) {
      const owner = this;
  
      if(_data == null) {
        //alert("Data가 없습니다.");
        //return false;
        _data = [];
      }
  
      if(!_X.exist$(_$wrap)) {
        alert("container가 없습니다.");
        return false;
      }

      // 값 초기화
      modeID = 0;
      level = 0;
      quizCount = 0;
      bg = {}
  
      // 1. data 정리
      let temp = _data[0];
      if(temp != null) {
        if(Array.isArray(temp) && temp[0] != null) temp = temp[0];
        if(temp.intro != null) introData = temp.intro;
        if(temp.ending != null) endData = temp.ending;
      }
      dataList = _data.slice(1);
      
      // 2. container 구성
      $wrap = _$wrap;
      $wrap.addClass(_C.x(_C.on));
  
      // intro
      if(_X.exist$($(_C._intro, $wrap))) {
        $intro = $(_C._intro, $wrap);
        // 레벨별 게임 시작
        $("li", $intro).children().off(_E.click).on(_E.click, function(e) {
          level = $(this).parent().index();
          mode.call(owner, MODE_GAME);
        });
      }

      // ending
      if(_X.exist$($(_C._ending, $wrap))) {
        $end = $(_C._ending, $wrap);
        
        // 다음 레벨 게임 시작
        if(_X.exist$($(_C.nextGame, $end))) {
          $btnNextLevel = $(_C.nextGame, $end);
          $btnNextLevel.off(_E.click).on(_E.click, function(e) {
            if(level < getTotalLevel.call(owner)-1) {
              ++level;
              mode.call(owner, MODE_GAME);
            }
            else {
              // TODO: 다음 레벨 없음
            }
          });
        }

        // 현재 레벨 게임 다시 시작
        if(_X.exist$($(_C.reGame, $end))) {
          $btnRestart = $(_C.reGame, $end);
          $btnRestart.off(_E.click).on(_E.click, function(e) {
            mode.call(owner, MODE_INTRO);
          });
        }
      }

      // game
      if(_X.exist$($(_C._game, $wrap))) {
        $game = $(_C._game, $wrap);
        timerWrap.init($game);

        // 난도 선택
        $levelTab = $(`ul${_C.tab}>li`, $game);
        if(!_X.exist$($levelTab)) $levelTab = $(`${_C.bg}>ul>li`, $game);
        //if(!_X.exist$($levelTab)) $levelTab = $(`ul:not([${_q_type.checkbox}]):not(${_C.levelLayer})`, $game).children("li");

        if(_X.exist$($levelTab)) {
          $levelTab.off(_E.click).on(_E.click, function(e) {
            level = $(this).index();
            mode.call(owner, MODE_GAME);
          });
        }

        // 퀴즈 영역
        if(_X.exist$($(_C.jsmun, $game))) {
          $quiz = $(_C.jsmun, $game);

          // 제목
          if(_X.exist$($(_C.quizTitle, $quiz))) {
            $quizTitle = $(_C.quizTitle, $quiz);
          }

          // 본문
          if(_X.exist$($(_C.quizAutoBody, $quiz))) {
            isAutoBuild = true;
            $quizBody = $(_C.quizAutoBody, $quiz);
          }
          else if(_X.exist$($(_C.quizManualBody, $quiz))) {
            isAutoBuild = false;
            $quizBody = $(_C.quizManualBody, $quiz);
          }

          // 풀이 버튼
          if(_X.exist$($(_C.btnCheck, $quiz))) {
            $btnCheck = $(_C.btnCheck, $quiz);
            $btnCheck.off(_E.click).on(_E.click, function(e) {
              check.call(owner);
            });
          }

          // 다음 문제 버튼
          if(_X.exist$($(_C.btnNext, $quiz))) {
            $btnNext = $(_C.btnNext, $quiz);
            $btnNext.off(_E.click).on(_E.click, function(e) {
              nextQuiz.call(owner);
            });
          }

          // 답안
          if(_X.exist$($(_C.quizEx, $quiz))) {
            $quizEx = $(_C.quizEx, $quiz);
          }
        }
      }
  
      // 3. 초기화
      resetList = [code.call(this, MODE_GAME), code.call(this, MODE_END)];
      mode.call(owner, MODE_INTRO);
      setTimeout(function() {
        broadcast.call(owner, _E.mode, code.call(owner, MODE_INTRO));
      }, 0);
    }
  
    function mode(_id) {
      let owner = this;

      modeID = _id;
      quizCount = 0;

      // clear quiz
      if(_X.exist$($quizBody)) {
        if(isAutoBuild) {
          if(quiz != null) {
            quiz.destroy();
            quiz = null;
          }
  
          $quizBody.off(_E.active);
          $quizBody.off(_E.check);
          $quizBody.empty();
          setQuizButtons.call(this, false);
        }
        else {
          $thisQuiz = null;
        }
      }

      // clear BG
      clearBG.call(this);

      if(bg == null) bg = {};

      // init mode
      if(_X.exist$($intro)) _id == MODE_INTRO ? $intro.addClass(_C.x(_C.active)) : $intro.removeClass(_C.x(_C.active));
      if(_X.exist$($game)) _id == MODE_GAME ? $game.addClass(_C.x(_C.active)) : $game.removeClass(_C.x(_C.active));
      if(_X.exist$($end)) _id == MODE_END ? $end.addClass(_C.x(_C.active)) : $end.removeClass(_C.x(_C.active));

      switch(_id) {
        case MODE_INTRO:
          // bg
          if(introData != null) {
            if(getBG.call(this, _id) == null) {
              let option = {
                id: _C._bg_video(code.call(owner, _id)),
                path: _path.video,
                player: true,
                autoplay: true,
                lastStop: true,
                section: []
              };

              bg[code.call(this, _id)] = new aniVideo(option);
            }

            $(_C.bgArea, $intro).empty().append(getBG.call(this, _id).create(introData));
          }

          break;

        case MODE_GAME:
          // bg
          let src;
          let section = [];

          report = [];

          if(
            dataList != null &&
            dataList.length > level &&
            Array.isArray(dataList[level]) &&
            dataList[level][0] != null
          ) {
            // 타임라인 적용
            if(dataList[level][0].time != null) {
              if(dataList[level][0].time.mp4 != null) src = dataList[level][0].time.mp4;
              section = dataList[level][0].time.end;
            }

            // 애니 끝나면 자동으로 다음 문제로 이동
            if(dataList[level][0].autoNext != null) autoNext = _X.toBoolean(dataList[level][0].autoNext);
            else autoNext = true;

            // random list를 대비하여 indexList 작성
            indexList = [];
            for(let i=0;i<dataList[level][0].length;++i) indexList.push(i);
          }
          
          // video 기반
          if(src != null) {
            if(getBG.call(this, _id) == null) {
              let option = {
                id: _C._bg_video(code.call(owner, _id)),
                path: _path.video,
                player: true,
                autoplay: false,
                lastStop: true,
                section: section
              };
  
              bg[code.call(this, _id)] = new aniVideo(option);
            }
  
            $(_C.bgArea, $game).empty().append(getBG.call(this, _id).create(src));
          }

          // quiz
          // 초기화
          if(!isAutoBuild) {
            $quizBody.children().not(_C.ani).hide();
            $quizBody.children().not(_C.ani).eq(level).show();

            // random list를 대비하여 indexList 작성
            indexList = [];
            for(let i=0;i<$quizBody.children().eq(level).children().length;++i) indexList.push(i);
          }

          if(isRandom) indexList = _X.shuffleArray(indexList);
          
          buildQuiz.call(this);

          // tab
          $levelTab.removeClass(_C.x(_C.active));
          $levelTab.eq(level).addClass(_C.x(_C.active));

          break;

        case MODE_END:
          if(endData != null && Array.isArray(endData) && endData.length > level) {
            // bg
            if(getBG.call(this, _id) == null) {
              let option = {
                id: _C._bg_video(code.call(owner, _id)),
                path: _path.video,
                player: true,
                lastStop: true,
                section: []
              };
              option.onfinish = _showButtons;

              bg[code.call(this, _id)] = new aniVideo(option);
            }

            $(_C.bgArea, $end).empty().append(getBG.call(this, _id).create(endData[level]));
            getBG.call(this, _id).stop().play();

            // 버튼을 감춤
            $(_C.btn_area, $end).hide();
          }
          else _showButtons();

          break;

        default:
          Debug.warning("[gameWrap.mode] NOTHING", _id);
      }

      broadcast.call(this, _E.mode, code.call(this, _id));

      // 추가로 수행할 함수
      // end: finish
      function _showButtons() {
        if(_X.exist$($btnNextLevel)) {
          level < getTotalLevel.call(this)-1 ? $btnNextLevel.show() : $btnNextLevel.hide();
        }
        $(_C.btn_area, $end).fadeIn(200);
      }
    }
    
    // bg
    function clearBG() {
      if(bg != null) {
        for(let k in bg) {
          if(bg[k] != null) {
            bg[k].stop();

            // clear
            if(resetList.indexOf(k) >= 0) {
              const $wrap = bg[k].getWrap();
              
              if($wrap != null) {
                const $base = $wrap.closest(_C.gameLayer).find(_C.bgArea);
                $wrap.off(_E.section);
                $wrap.off(_E.finish);
                bg[k].destroy();
                if(_X.exist$($base)) $base.empty();
              }

              bg[k] = null;
            }
          }
        }
      }
    }

    // quiz
    function buildQuiz(_data) {
      const owner = this;
      const data = _data != null ? _data : quizData.call(this);
      if(isAutoBuild && data == null) return false;

      tryCount = 0;

      $game.attr("data-count", quizCount+1);

      // 상단 제목
      if(_X.exist$($quizTitle) && data && data.title != null) {
        $quizTitle.html(`<span class='num'>${quizCount+1}</span> ${data.title}`);
      }

      // 정답 버튼
      if(_X.exist$($btnCheck)) {
        if(data && data.ans != null && data.ans.btnPos != null) {
          let o = _X.toObject(data.ans.btnPos, ["left:px", "top:px"]);
          for(let k in o) {
            $btnCheck.css(k, o[k]);
          }
        }
      }
      
      if(_X.exist$($quizBody)) {
        // 문제 : 자동 생성
        if(isAutoBuild) {
          if(quiz != null) {
            quiz.destroy();
            quiz = null;
          }
  
          $quizBody.empty();
  
          switch(data.type) {
            case TYPE_DUMMY :
              quiz = new quizDummy(data);
              break;

            case TYPE_CHECK :
              quiz = new quizCheckbox(data);
              break;

            case TYPE_INPUT :
              quiz = new quizInput(data);
              break;
    
            default:
              Debug.warning("[game.quiz.buildQuiz] 없는 타입");
          }
  
          if(quiz != null) {
            // 답안
            if(data.ex != null) {
              $quizEx = $(`<div class='ex'></div>`);
              if(data.ex.pos != null) {
                $quizEx.css("left", data.ex.pos[0][0]);
                $quizEx.css("top", data.ex.pos[0][1]);
              }
  
              if(data.ex.txt != null) $quizEx.html(Array.isArray(data.ex.txt) ? data.ex.txt[0] : data.ex.txt);
  
              $quizBody.append($quizEx);
            }
  
            // quiz
            $quizBody.append(quiz.getWrap());
            $quizBody.off(_E.active).on(_E.active, function(e, _idx) {
              broadcast.call(owner, _E.select, _idx);
              if(isQuick) check.call(owner);
            });
            $quizBody.off(_E.check).on(_E.check, function(e) {
              check.call(owner);
            });
  
            broadcast.call(this, _E.quiz, quizCount);
          }
  
          // 이미지
          if(data.jsmun != null) {
            if(data.jsmun.img != null) {
              let src = Array.isArray(data.jsmun.img) ? data.jsmun.img[0] : data.jsmun.img;
              src = getPath.call(this, src, "image");
              let img = `<img src='${src}' style='position: absolute;' />`;
              $quizBody.prepend(img);
            }
          }
        }
        // 문제: 수동 제작
        else {
          // 초기화
          $quizBody.children().eq(level).children().hide();
          $quizBody.children().eq(level).children().off(_E.active);
          $quizBody.children().eq(level).children().off(_E.check);

          $thisQuiz = $quizBody.children().eq(level).children().eq(getIndex(quizCount));
          if(_X.exist$($thisQuiz)) {
            $thisQuiz.show();

            if(_q_type.getIt($thisQuiz) != null) {
              _q_type.do($thisQuiz, null, "reset");
              _q_type.do($thisQuiz, _q_type.input, "setFocus");
            }
            
            $quizBody.off(_E.active).on(_E.active, function(e, _idx) {
              broadcast.call(owner, _E.select, _idx);
              if(isQuick) check.call(owner);
            });
            $quizBody.off(_E.check).on(_E.check, function(e) {
              check.call(owner);
            });
            
            // ex
            if(_X.exist$($(_C.quizEx, $thisQuiz))) {
              $quizEx = $(_C.quizEx, $thisQuiz);
            }
            else {
              $quizEx = null;
            }

            // sequence ani 제어
            const $me = ani.call(owner, _C.aniQuiz);
            broadcast.call(this, _E.quiz, quizCount);
          }
          else {
            $thisQuiz = null;
          }
        }
      }

      // TODO: bg 처리
      if(getBG.call(this, MODE_GAME)) {
        const bg = getBG.call(this, MODE_GAME);

        // 1: videoControl
        if(bg.selector() == _ani_type.video) {
          setTimeout(function() {
            bg.seek(timeData.call(owner, quizCount)).play();
            bg.one(_E.section, function(e) {
              bg.pause().seek(timeData.call(owner, quizCount));
            });
          }, 0);
          
          /*
          if(quizCount == 0) {
            bg.stop().play();
            setTimeout(function() {
              bg.pause().seek(timeData.call(owner, quizCount));
            }, 1000);
          }
          else {
            bg.pause().seek(timeData.call(owner, quizCount));
          }
          */
        }
      }

      // etc
      setQuizButtons.call(this, false);

      // timer
      if(useTimer) {
        startTimer.call(this, timerLimit);
      }

      return true;
    }

    function nextQuiz() {
      ++quizCount;
      if(quizData.call(this) == null) {
        if(!_X.exist$($thisQuiz) || quizCount>=$thisQuiz.parent().children().length) mode.call(this, MODE_END);
        else buildQuiz.call(this);
      }
      else buildQuiz.call(this);

      if(getBG.call(this, MODE_GAME) != null) getBG.call(this, MODE_GAME).off(_E.section);
    }

    function check() {
      const owner = this;

      let isOK = false;
      ++tryCount;

      // 자동 생성 사용중
      if(quiz != null) {
        isOK = quiz.check();
        if(isOK) quiz.setDisable(true);
      }
      // 수동 제작 사용중
      else if($thisQuiz != null) {
        if(_q_type.getIt($thisQuiz) != null) {
          _q_type.do($thisQuiz, null, "check", function(_b) {
            isOK = _b;
          });
          if(isOK) _q_type.do($thisQuiz, null, "setDisable", true);
        }
      }

      // sequence(p5)
      let $p5 = ani.call(owner, isOK ? _C.aniO : _C.aniX);
      
      if(autoNext) {
        if(_X.exist$($p5)) {
          $p5.off(_E.finish);
          $p5.one(_E.finish, function(e) {
            ani.call(owner);
            if(isOK) nextQuiz.call(owner);
            else if(tryLimit>0 && tryCount>=tryLimit) nextQuiz.call(owner);
            else ani.call(owner, _C.aniQuiz);
          });
        }
        else {
          setTimeout(function() {
            if(isOK) nextQuiz.call(owner);
            else if(tryLimit>0 && tryCount>=tryLimit) nextQuiz.call(owner);
          }, autoNextDuration);
        }
      }

      if(isOK) {
        setQuizButtons.call(this, true);
        if(report == null) report = [];
        report[quizCount] = true;
        broadcast.call(this, _E.o, quizCount);
      }
      else {
        if(report == null) report = [];
        report[quizCount] = false;
        broadcast.call(this, _E.x, quizCount);
      }

      // video bg 처리
      if(getBG.call(this, MODE_GAME)) {
        const bg = getBG.call(this, MODE_GAME);
        const unit = (Array.isArray(dataList) && dataList.length > 0) ? dataList.length : 0;
        const to = isOK ? quizCount + unit : quizCount + unit*2;

        // 1: videoControl
        if(bg.selector() == _ani_type.video) {
          bg.seek(timeData.call(owner, to)).play();
          if(autoNext) {
            bg.off(_E.section);
            bg.one(_E.section, function(e) {
              // 맞힘
              if(isOK) {
                bg.pause();
                nextQuiz.call(owner);
              }
              // 틀렸지만 기회 없음
              else if(tryLimit>0 && tryCount>=tryLimit) {
                bg.pause();
                nextQuiz.call(owner);
              }
              // 틀림
              else {
                bg.pause().seek(timeData.call(owner, quizCount));
                startTimer.call(owner, timerLimit);
              }
            });
          }
        }
      }

      resetTimer.call(owner);
    }

    function ani(_mode, _$m) {
      if(_mode == null) _mode = "";
      if(_$m == null) {
        _$m = $(`${_C.ani} [${_ani_type.p5}], ${_C.ani} [${_ani_type.sequence}]`, $thisQuiz);
        if(!_X.exist$(_$m)) {
          _$m = $(`${_C.ani} [${_ani_type.p5}], ${_C.ani} [${_ani_type.sequence}]`, $quizBody);
          //_$m = $quizBody.children(`${_C.ani}`).children();
        }
      }

      let $list = _X.check$(_$m);
      let $me;

      if(_X.exist$($list)) {
        $list.each(function(_idx, _m) {
          if($(this).is(_mode)) {
            p5Util.do($(this), "gotoAndPlay", 1);
            $(this).show();
            $me = $(this);
          }
          else {
            p5Util.do($(this), "stop");
            $(this).hide();
          }
          
          $(this).off(_E.finish);
        });
      }

      return $me;
    }

    function getTotalLevel() {
      if(dataList != null && dataList.length > 0) return dataList.length;
      else {
        if(_X.exist$($(`${_C.ani} [${_ani_type.p5}], ${_C.ani} [${_ani_type.sequence}]`, $thisQuiz))) return $(`${_C.ani} [${_ani_type.p5}], ${_C.ani} [${_ani_type.sequence}]`, $thisQuiz).length;
        else if($(`${_C.ani} [${_ani_type.p5}], ${_C.ani} [${_ani_type.sequence}]`, $quizBody)) return $(`${_C.ani} [${_ani_type.p5}], ${_C.ani} [${_ani_type.sequence}]`, $quizBody).length;
      }

      return 0;
    }
  
    function reset() {
      console.log("reset");
    }
  
    function destroy() {
      if(frameworks != null && frameworks.length > 0) {
        for(let i=0; i<frameworks.length; ++i) {
          if(frameworks[i] != null && frameworks[i].key != null && frameworks[i].fn != null && utilx.exist$($wrap)) {
            let $m = $wrap.find(`*[${frameworks[i].key}]`);
            $m[frameworks[i].fn]("stop");
            $m[frameworks[i].fn]("destroy");
          }
        }
      }

      if(quiz != null) {
        quiz.destroy();
        quiz = null;
      }
    }

    // utilities

    // quiz 관련 버튼 제어
    function setQuizButtons(_b) {
      if(_X.exist$($btnCheck)) $btnCheck.setActive$(_b);
      if(_X.exist$($btnNext)) $btnNext.setActive$(_b);
      if(_X.exist$($quizEx)) $quizEx.setActive$(_b);
    }

    // bg 개체 가져오기
    function getBG(_id) {
      return (bg != null && bg[code.call(this, _id)] != null) ? bg[code.call(this, _id)] : null;
    }

    // quiz 데이터 가져오기
    function quizData() {
      if(dataList == null || !Array.isArray(dataList) || dataList.length <= level) return null;
      if(Array.isArray(dataList[level])) return dataList[level].length > quizCount ? dataList[level][getIndex(quizCount)] : null;
      return dataList[level];
    }

    // indexList에서 index 가져오기
    function getIndex(_id) {
      if(indexList == null || indexList <= _id) return _id;
      return indexList[_id];
    }

    // timeData to seek for videoControl
    function timeData(_to) {
      const data = quizData.call(this);
      if(_to == null) _to = quizCount;
      
      if(
        data != null &&
        data.time != null &&
        data.time.start != null &&
        Array.isArray(data.time.start) &&
        data.time.start.length > _to
      ) {
        return _X.formatToSecond(data.time.start[_to]);
      }
      else return "";
    }

    // 숫자로 된 mode 고유값을 문자로 변환
    function code(_id) {
      switch(_id) {
        case MODE_INTRO:
          return _mode.intro;
        case MODE_GAME:
          return _mode.game;
        case MODE_END:
          return _mode.end;
        default:
          return _mode.unknown;
      }
    }

    // 경로 정리
    function getPath(_url, _type) {
      let url = _type != null && _path[_type] != null ? _path[_type] : "";
      _url = _X.trim(_url);
      if(_url.charAt(0) == "/") _url = _url.substring(1);
      return url + _url;
    }

    // trigger
    function broadcast(_event, _option) {
      if($wrap != null) {
        $wrap.trigger(_event, _option);
      }
    }

    // timer
    function startTimer(_limit) {
      const owner = this;

      if(_limit == null) _limit = 3;
      timerWrap.do(0, _limit);

      timerUtil.start(_limit,
        function(_t) {
          //console.log("[onTime]", _t);
          timerWrap.do(_t, _limit);
        },
        function() {
          //console.log("[onFinish]");
          timerWrap.do(_limit, _limit);
          check.call(owner);
        }
      );
    }

    function resetTimer() {
      //console.log("[resetTimer]");
      timerUtil.reset();
    }
  
    return {
      init: initModule,
      reset: reset,
      destroy: destroy,
      check: check,

      mode: function() {
        return code.call(this, modeID);
      },
      setMode: function(_mode) {
        mode.call(this, _mode)
      },
      level: function() {
        return level;
      },
      getReport: function() {
        return report;
      },
      quizCount: function() {
        return quizCount;
      },
      getIndexList: function() {
        return indexList;
      },
      thisQuiz: function() {
        if(modeID == MODE_GAME) {
          if(isAutoBuild) return $quizBody;
          else {
            let id = indexList != null && indexList.length > quizCount ? indexList[quizCount] : quizCount;
            return $quizBody.children().eq(level).children().eq(id);
          }
        }
        else return null;
      },
      initFramework: function(_$base) {
        if(_$base == null) _$base = ".con_contents";
        let $m = _X.check$(_$base);
        if(_X.exist$($m)) {
          const table = frameworks;

          for(let i=0; i<table.length; ++i) {
            $m.find(`*[${table[i].key}]`).each(function() {
              $(this)[table[i].fn](styleToJson($(this)[0], $(this).attr(table[i].key)));
            })
          }
        }
      }
    }
  })();


  /////////////////////
  ///// QUIZ //////////
  /////////////////////

  // 유틸리티
  quizUtil = quizUtil || (function() {
    return {
      types: function() {
        return _q_type.types;
      },

      hasQuiz: function(_$m, _type) {
        return _q_type.hasIt(_$m, _type);
      },

      getQuiz: function(_$m, _type) {
        return _q_type.getIt(_$m, _type);
      },

      check: function(_$m) {
        let output = false;
        _q_type.do(_$m, null, "check", function(_b) {
          output = _b;
        });

        return output;
      },

      getValue: function(_$m) {
        let output = null;
        _q_type.do(_$m, null, "getValue", function(_v) {
          output = _v;
        });

        return output;
      },

      getAnswer: function(_$m) {
        let output = [];
        _q_type.do(_$m, null, "getAnswer", function(_v) {
          output = _v;
        });

        return output;
      },

      showAnswer: function(_$m) {
        _q_type.do(_$m, null, "showAnswer");
      },

      setDisable: function(_$m, _b) {
        _q_type.do(_$m, null, "setDisable", _b);
      }
    }
  })();

  // 더미
  quizDummy = quizDummy || (function() {
    let $wrap;
    const _A = {
      _me: _q_type.dummy
    };

    return Class.extend({
      init: function(_data) {
        $wrap = $(`<div ${_A._me}'></div>`);

        let options = {};
        if(_data != null) {
          // 답안
          if(_data.ans != null && _data.ans.answer != null) {
            options.answer = _data.ans.answer;
          }

          // init
          $wrap.quizDummy(options);
        }
      },
      getWrap: function() {
        return $wrap;
      },
      reset: function() {
        if($wrap != null) $wrap.quizDummy("reset");
      },
      destroy: function() {
        if($wrap != null) $wrap.quizDummy("destroy");
        $wrap = null;

        $(FrameWork.wrapElement).off(click);
        if(this._super) this._super();
      },

      check: function() {
        let ok = false;
        return ok;
      },
      setDisable: function(_b) {
        if($wrap != null) $wrap.quizDummy("setDisable", _b);
      },
      selector: _A._me,
    });
  })();

  // 객관식
  quizCheckbox = quizCheckbox || (function() {
    let $wrap;
    const _A = {
      _me: _q_type.checkbox
    };

    return Class.extend({
      init: function(_data) {
        $wrap = $(`<ul class='qCheck' ${_A._me} style='position: absolute;'></ul>`);

        // 선택 버튼
        let $list = [];
        let options = {};

        if(_data != null) {
          const data = _data.list;

          if(data != null) {
            _X.setElement($list, data, "pos", ["left:px", "top:px"], "li");
            _X.setElement($list, data, "w", ["width:px", "height:px"], "li");

            if(data.txt != null) {
              let length = Math.min($list.length, data.txt.length);
              for(let i=0; i<length; ++i) {
                if($list[i] != null) {
                  if(data.class != null) $list[i].addClass(data.class);
                  if(data.txt[i] != null) $list[i].append(data.txt[i]);
                }
              }
            }
          }

          for(let i=0; i<$list.length; ++i) {
            $list[i].css("position", "absolute");
            // append
            $wrap.append($list[i]);
          }

          // 답안
          if(_data.ans != null) {
            if(_data.ans.answer != null) {
              if(Array.isArray(_data.ans.answer)) {
                options.answer = _data.ans.answer.join(",");
                if(_data.ans.answer.length > 1) options.multi = true;
              }
              else {
                options.answer = _data.ans.answer;
              }
            }
          }

          // init
          $wrap.quizCheckbox(options);
        }
      },
      getWrap: function() {
        return $wrap;
      },
      reset: function() {
        if($wrap != null) $wrap.quizCheckbox("reset");
      },
      destroy: function() {
        if($wrap != null) $wrap.quizCheckbox("destroy");
        $wrap = null;

        $(FrameWork.wrapElement).off(click);
        if(this._super) this._super();
      },

      check: function() {
        let ok = false;
        if($wrap != null) {
          $wrap.quizCheckbox("check", function(_b) {
            ok = _b;
          });
        }

        return ok;
      },
      setDisable: function(_b) {
        if($wrap != null) $wrap.quizCheckbox("setDisable", _b);
      },
      selector: _A._me,
    });
  })();

  // 주관식
  quizInput = quizInput || (function() {
    let $wrap;
    const _A = {
      _me: _q_type.input,
      _answer: "data-answer"
    }

    return Class.extend({
      init: function(_data) {
        $wrap = $(`<div class='input' ${_A._me} style='position: absolute; left: 0; top: 0;'></div>`);

        // 입력창
        let $list = [];
        let options = {setFocus: true};
        let solution;

        if(_data != null) {
          let data = _data.ans;

          if(data != null) {
            _X.setElement($list, data, "pos", ["left:px", "top:px"], "input:text");
            _X.setElement($list, data, "w", ["width:px", "height:px"], "input:text");

            if(data.answer != null) solution = _X.toArray(data.answer);
          }
        }

        for(let i=0; i<$list.length; ++i) {
          // append
          if(
            solution != null &&
            Array.isArray(solution) &&
            solution.length > i &&
            solution[i] != null
          ) {
            $list[i].attr(_A._answer, solution[i]);
            $list[i].css("position", "absolute");
          }
          $wrap.append($list[i]);
        }

        // init
        $wrap.quizInput(options);
        setTimeout(function() { $wrap.quizInput("setFocus") }, 0);
      },
      getWrap: function() {
        return $wrap;
      },
      reset: function() {
        if($wrap != null) $wrap.quizInput("reset");
      },
      destroy: function() {
        if($wrap != null) $wrap.quizInput("destroy");
        $wrap = null;

        $(FrameWork.wrapElement).off(click);
        if(this._super) this._super();
      },

      check: function() {
        let ok = false;
        if($wrap != null) {
          $wrap.quizInput("check", function(_b) {
            ok = _b;
          });
        }

        return ok;
      },
      setDisable: function(_b) {
        if($wrap != null) $wrap.quizInput("setDisable", _b);
      },
      selector: _A._me,
    });
  })();


  /////////////////////
  ///// ANIMATION /////
  /////////////////////

  // videoControl
  aniVideo = aniVideo || (function() {
    let $wrap;
    let path;
    let id = "";
    let config = {};
    let callback = {};

    const _A = {
      _me: "data-video-control"
    }

    const W0 = "100%";
    const H0 = "904px";

    function create(_src, _option, _poster) {
      const owner = this;

      let style = {};
      let options = config;
      let attr = _A._me;

      if(id != "") attr += ` id='${id}'`;
      
      if(_src != null) {
        options.src = getPath.call(this, _src);
        options.poster = _poster != null ? getPath.call(this, _poster) : options.src.replace(".mp4", ".jpg");
      }
      else if(_poster != null) {
        options.poster = getPath.call(this, _poster);
      }
      
      if(_option != null) {
        for(let k in _option) {
          switch(k) {
            case "width":
            case "height":
              style[k] = _option[k];
              break;
              
            default:
              options[k] = _option[k];
          }
        }

        style = $.extend(
          {},
          {width: W0, height: H0},
          style!=null && style
        );
      }

      $wrap = $(`<div ${attr} style='${_X.toOptions(style)}'><div class='poster'></div></div>`);

      $wrap.videoControl(options);
      $wrap.videoControl("play");

      if(callback != null) {
        for(let k in callback) {
          _$.call(owner).on(k, function(e, _o) {
            doCallback.call(owner, k, _o);
          });
        }
      }

      // append될 것으로 가정하고 $wrap 갱신
      setTimeout(function() { _$.call(owner); }, 0);

      return $wrap;
    }

    function destroy() {
      if($wrap != null && $wrap.hasAttr$(_A._me)) {
        $wrap.videoControl("stop");
        //$wrap.videoControl("destroy");
        $wrap.off(_E.section);
        $wrap.off(_E.finish);
        $wrap.remove();
      }

      $wrap = null;
    }

    function getPath(_url, _path) {
      _url = _X.trim(_url);
      if(_url.charAt(0) == "/") _url = _url.substring(1);
      return (_path != null ? _path : path) + _url;
    }

    function setCallback(_e, _f, _isOne) {
      let owner = this;

      if(_isOne) {
        if($wrap != null) $wrap.one(_e, function(e, _o) {
          if(_f != null && typeof _f === "function") _f(_o);
        });
      }
      else {
        callback[_e] = _f;
        if($wrap != null) $wrap.on(_e, function(e, _o) {
          doCallback.call(owner, _e, _o);
        });
      }
    }

    function doCallback(_code, _param) {
      if(callback != null && callback[_code] != null && typeof callback[_code] === "function") {
        callback[_code](_param);
      }
    }

    // IMPORTANT: 그때그때 업데이트 해줘야 정상 작동
    function _$() {
      if(id != "" && _X.exist$($(`#${id}`))) {
        return $wrap = $(`#${id}`);
      }
      else {
        return $wrap;
      }
    }

    return Class.extend({
      init: function(_o) {
        const owner = this;

        if(_o != null) {
          for(let k in _o) {
            switch(k.toLowerCase()) {
              case "path":
                path = _o[k];
                break;

              case "id":
                id = _o[k];
                break;

              case "onfinish":
                setCallback.call(owner, _E.finish, _o[k]);
                break;

              default:
                config[k] = _o[k];
            }
          }
        }
      },
      create: function(_src, _option, _poster) {
        return create.call(this, _src, _option, _poster);
      },
      destroy: function() {
        destroy.call(this);

        $(FrameWork.wrapElement).off(click);
        if(this._super) this._super();
      },
      getWrap: function() {
        return $wrap;
      },
      play: function() {
        if(_X.exist$($wrap)) _$.call(this).videoControl("play");
        return this;
      },
      stop: function() {
        if(_X.exist$($wrap)) _$.call(this).videoControl("stop");
        return this;
      },
      pause: function() {
        if(_X.exist$($wrap)) _$.call(this).videoControl("pause");
        return this;
      },
      seek: function(_to) {
        if(_X.exist$($wrap)) _$.call(this).videoControl("seek", _to);
        return this;
      },
      one: function(_e, _f) {
        setCallback.call(this, _e, _f, true);
      },
      off: function(_e) {
        if(_X.exist$($wrap)) _$.call(this).off(_e);
      },
      selector: function() {
        return _A._me;
      }
    });

  })();


  /////////////////////
  ///// UTILITIES /////
  /////////////////////

  // util
  _X = utilx || {
    // check$: 문자값이면 $로 바꿔줌
    check$: function (_q) {
      if (typeof _q == "string") _q = $(_q);
      return _q;
    },
    // exist$: $이 null인지 아닌지 판별
    exist$: function (_$m) {
      //return _$m != null && _$m.length > 0;
      return (_$m instanceof jQuery) && _$m.length > 0;
    },
    // format to second: 시간을 초로 환산
    formatToSecond: function (_t) {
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
    },
    // trim: 텍스트 앞 뒤 공백 제거
    trim: function (_v) {
      return String(_v).replace(/(^\s*)|(\s*$)/g, "");
    },
    // toArray: 인수를 array로 정리. 1차 배열만 허용
    toArray: function (_args) {
      if (_args == null) return null;
      if (Array.isArray(_args)) return _args;

      if (typeof _args == "number" || typeof _args == "boolean")
        _args = [_args];
      else if (typeof _args == "string") {
        let t = _X.trim(_args).replace(/\](.*?)\,(.*?)\[/g,"],[").split(/\]\,\[/);
        for(i=0;i<t.length;++i) {
          t[i] = String(_X.trim(t[i]).replace(/\[/g, "").replace(/\]/g, "")).split(",")
        }
        _args = t;
      }

      if (_args.length <= 0) return null; // return [];
      if (_args.length == 1 && Array.isArray(_args[0])) _args = _args[0];

      return _args;
    },
    // shuffleArray: 배열 순서 섞기
    shuffleArray: function(_a) {
      for (let i = _a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [_a[i], _a[j]] = [_a[j], _a[i]];
      }
      return _a;
    }
  }

  // setElement: {_tag}에 
  _X.setElement = function(_list, _data, _key, _form, _tag) {
    if(_list == null) _list = [];
    if(_tag == null) _tag = "div";

    if(_data[_key] != null) {
      if(Array.isArray(_data[_key])) {
        if(Array.isArray(_data[_key][0])) {
          for(let i=0; i<_data[_key].length; ++i) {
            if(_list[i] == null) {
              if(_tag == "input:text") _list[i] = $(`<input type='text' />`);
              else _list[i] = $(`<${_tag}></${_tag}>`);
            }
            let o = _X.toObject(_data[_key][i], _form);
            if(o != null) {
              for(let k in o) {
                _list[i].css(k, o[k]);
              }
            }
          }
        }
      }
    }
  }

  // toObject: Array를 {_key}에 나열한 key값으로 정리하여 object로 반환
  _X.toObject = function(_o, _key) {
    if(_o == null) return null;
    if(_key == null) return _o;

    let temp = {};

    if(Array.isArray(_key)) {
      if(Array.isArray(_o)) {
        let length = Math.min(_o.length, _key.length);
        for(let i=0; i<length; ++i) {
          let k = __getKey(_key[i]);
          temp[k.key] = _o[i] + k.tail;
        }
      }
      else if(typeof _o === "object") {
        for(let i=0; i<_key.length; ++i) {
          let k = __getKey(_key[i]);
          temp[k.key] = _o[k.key] + k.tail;
        }
      }
      else {
        let k = __getKey(_key[0]);
        temp[k.key] = _o + k.tail;
      }
    }
    else if(typeof _key === "string") {
      let k = __getKey(_key);
      temp[k.key] = _o + k.tail;
    }
      
    return temp;

    function __getKey(_key) {
      let temp = _key.split(":");
      let key = "";
      let tail = "";

      if(temp.length > 0) key = temp[0];
      if(temp.length > 1) tail = temp[1];

      return {key:key, tail:tail};
    }
  }

  // toOptions: object를 style 형식의 string으로 변환 (key:value;)
  _X.toOptions = function(_o) {
    let output = "";
    if(typeof _o === "object") {
      for(let k in _o) output += ((isNaN(_o[k]) && typeof _o[k] === "String") ? `${k}:'${_o[k]}';` : `${k}:${_o[k]};`);
    }
    return output;
  }

  // gameTimer
  timerUtil = timerUtil || function() {
    const _E = {
      "ontime": "ontime",
      "finish": "finish"
    }

    function reset() {
      clearInterval(this.id);
      this.count = 0;
      this.active = false;
      this.term = 0;
    }
  
    return {
      start: function(_limit, _onTime, _onFinish, _term) {
        const owner = this;
        let $m;

        // reset부터 시작
        reset.call(this);
  
        if(!isNaN(_term)) owner.term = _term>100 ? _term : _term*1000;
        else owner.term = 100;
        if(typeof _onTime !== "function" && _X.exist$(_X.check$(_onTime))) {
          $m = _X.check$(_onTime);
          if(!isNaN(_onFinish)) owner.term = _onFinish;
        }

        this.active = true;
        this.id = setInterval(
          function() {
            if(!owner.active) return;

            ++owner.count;
            if(_limit != null && _limit > 0 && owner.count*owner.term >= _limit*1000) {
              reset.call(owner);
              if(typeof _onFinish === "function") _onFinish();
              else if($m != null) $m.trigger(_E.finish);
              return;
            }
            else if(typeof _onTime === "function") _onTime(owner.count*owner.term/1000);
            else if($m != null) $m.trigger(_E.ontime, owner.count*owner.term/1000);
          }, owner.term);
      },
      stop: reset,
      reset: reset,
      pause: function() { this.active = false; },
      resume: function() { this.active = true; },
      getTime: function() { return this.count * this.term }
    }
  }();

  timerWrap = timerWrap || function() {
    const _C = {
      off: ".off",

      x: function(_key) {
        if (typeof _key !== "string") return _key;
        _key = String(_key).replace(/(^\s*)|(\s*$)/g, "");
        return (String(_key).charAt(0) == "." || String(_key).charAt(0) == "#") ? _key.substring(1) : _key;
      },
    }
    const _E = {
      "ontime": "ontime"
    }

    let $game;

    return {
      init: function(_$m) {
        $game = _$m;
      },
      do: function(_t, _limit) {
        if($game.find(".timer").hasClass("dot")) {
          const $timer = $game.find(".timer>ul>li");
          if(_X.exist$($timer)) {
            const v = _limit != null ? $timer.length*(1-(_t/_limit)) : $timer.length*(1-_t);
            $timer.each(function(_idx, _m) {
              _idx<v ? $(this).removeClass(_C.x(_C.off)) : $(this).addClass(_C.x(_C.off));
            });
          }
        }
        else if($game.find(".timer").hasClass("bar")) {
          const $bar = $game.find(".timer .bar");
          if(_X.exist$($bar)) {
            if($game.find(".timer").hasClass("vertical")) {
              let h0 = $bar.height();
              let y = Math.round(_limit != null ? h0*(_t/_limit) : h0*(_t));
              $bar.css({"top": `${y}px`});
            }
            else {
              let w0 = $bar.width();
              //let x = 0 - Math.round(_limit != null ? w0*(_t/_limit) : w0*(_t));
              let x = Math.round(_limit != null ? w0*(_t/_limit) : w0*(_t)) - w0;
              $bar.css({"left": `${x}px`});
            }
          }
        }

        $game.trigger(_E.ontime, _t);
      }
    }
  }();


  /////////////////////
  /////// CALL ////////
  /////////////////////
  game = gameWrap;
  gameTimer= timerUtil;
  quizUtil = quizUtil;

})(jQuery);


/////////////////////
///// FRAMEWORK /////
/////////////////////

/**
 * QuizDummy
 */
(function ($) {
  "use strict";

  var QuizDummy = QuizDummy || (function () {
    function initModule() {
      const owner = this;
      owner.me = $(owner.element);

      console.log("[QuizDummy.init]", QuizDummy.selector);

      owner.solution = owner.options.answer;
    }

    return BaseUI.extend({
      init: function (_element, _options) {
        this._super(_element, _options);
        initModule.call(this);
      },
      reset: function () {},
      check: function(_callback) {},
      showAnswer: function(_answer) {},
      getValue: function(_callback) {},
      getAnswer: function(_callback) {
        if(_callback != null && typeof _callback === "function") {
          _callback(this.solution);
        }
      },
      setDisable: function(_b) {},
    });
  })();

  QuizDummy.DEFAULT = {
    answer: ""
  }
  QuizDummy.selector = "quiz-dummy";

  function Plugin(_option, _params) {
    let _dataKey = QuizDummy.selector;
    
    return this.each(function () {
      var $this = $(this);
      var data = $this.data(_dataKey);
      var options = $.extend(
        {},
        QuizDummy.DEFAULT,
        typeof _option == "object" && _option
      );

      if (!data || typeof data == "string")
        $this.data(_dataKey, (data = new QuizDummy($this, options)));
      if (typeof _option === "string" && typeof data[_option] === "function") data[_option](_params);
    });
  }

  window.QuizDummy = QuizDummy;
  $.fn.quizDummy = Plugin;
  $.fn.quizDummy.Constructor = QuizDummy;

  // FrameWork에 등록
  let selector = "data-" + QuizDummy.selector;
  FrameWorkPlus.add(selector, "quizDummy");

})(jQuery);


/**
 * QuizCheckbox
 */
(function ($) {
  "use strict";

  var QuizCheckbox = QuizCheckbox || (function () {
    const _E = {
      click: click || "click",
      keyup: "keyup",
      active: "active",
      overflow: "overflow"
    }

    const _C = {
      correct: ".correct",
      wrong: ".wrong",
      answer: ".answer",

      x: function(_key) {
        if (typeof _key !== "string") return _key;
        _key = String(_key).replace(/(^\s*)|(\s*$)/g, "");
        return (String(_key).charAt(0) == "." || String(_key).charAt(0) == "#") ? _key.substring(1) : _key;
      }
    }

    function initModule() {
      const owner = this;
      owner.me = $(owner.element);

      console.log("[QuizCheckbox.init]", QuizCheckbox.selector);

      // options 정리
      if(owner.options.config != null) {
        let config = owner.options.config;
        if(typeof config === "string") {
          config = utilx.trim(config);
          if(config.charAt(0) == "$") config = config.substring(1);
          config = window[config];
        }
        if(config != null && typeof config === "object") {
          for(let k in config) owner.options[k] = config[k];
        }
      }

      // check할 때 개체에 .correct/.wrong 붙이기
      owner.checkResult = utilx.checkValue(owner.options.checkResult) ? utilx.toBoolean(owner.options.checkResult) : false;

      owner.solution = utilx.toArray(owner.options.answer);
      owner.limit = owner.options.limit || 0;
      owner.isRadio = !utilx.toBoolean(owner.options.multi);
      owner.enableKeyboard = owner.options.keyboard != null ? utilx.toBoolean(owner.options.keyboard) : true;

      if(owner.options.group != null) {
        owner.isRadio = false;
        owner.groupList = owner.options.group.split("|");
      }

      owner.childrenName = owner.options.item || "li";
      if(
        owner.childrenName.toLowerCase() != "li" &&
        owner.childrenName.toLowerCase() != "div" &&
        owner.childrenName.toLowerCase() != "span" &&
        owner.childrenName.toLowerCase() != "p"
      ) {
        owner.childrenName = utilx.dot(owner.childrenName);
      }

      // item 정리
      owner.itemList = owner.me.find(owner.childrenName);
      if(owner.itemList != null && owner.itemList.length > 0) {
        $(owner.itemList).each(function (_idx, _m) {
          $(this).off(_E.click).on(_E.click, function(e) {
            if(owner.isDisable) return false;

            // TODO: group이 모두 선택된 경우 처리
            // TODO: 아무래도 active를 받아 처리하는 것 보다 다른 방법을 고민해야 할지도...

            if(owner.groupList != null && owner.groupList.length > 1) {
              _setGroupClick.call(owner, $(this).index());
            }
            else {
              _setClick.call(owner, $(this).index());
              owner.me.trigger(_E.active, $(this).index()+1);
            }
          });
        });
      }

      // init
      reset.call(owner);
      if(this.options.secret) this.me.attr(`data-${QuizCheckbox.selector}`, "");

      // keyboard 조작
      if(owner.enableKeyboard) {
        $(document).on(_E.keyup, _onKey.bind(owner));
      }
    }

    // public
    // 초기화
    function reset() {
      this.isDisable = false;
      
      if(this.itemList != null) {
        this.itemList.removeActive$();
        this.itemList.removeClass(_C.x(_C.correct));
        this.itemList.removeClass(_C.x(_C.wrong));
      }
    }

    // 공장 초기화
    function destroy() {
      reset.call(this);
      this.itemList = null;
      this.solution = null;
      $(document).off(_E.keyup, _onKey.bind(this));
    }

    // 정답 비교
    function check() {
      const owner = this;
      
      // 무조건 맞게 함
      if(this.solution == null || this.solution.length <= 0) return true;

      let user = getValue.call(this);

      // 맞고 틀리는 것을 표시하는 경우
      if(this.checkResult) {
        $(owner.itemList).each(function (_idx, _m) {
          if (utilx.exist$($(this))) {
            $(this).removeClass(_C.x(_C.correct));
            $(this).removeClass(_C.x(_C.wrong));

            if (owner.isRadio) {
              if ($(this).isActive$()) {
                $(this).addClass(_C.x(_idx == owner.solution - 1 ? _C.correct : _C.wrong));
              }
            }
            else {
              let ox = -1;
              if(_isCorrect(_idx)) ox = $(this).isActive$() ? 1 : 0;
              else ox = $(this).isActive$() ? 0 : -1;
              _setOX($(this), ox);
            }

            $(this).removeActive$();
          }
        });
      }

      if(user == null || user.length <= 0) return false;
      if(this.isRadio) return (parseInt(this.solution[0]) < 0 || parseInt(this.solution[0]) == parseInt(user));
      else {
        if(this.solution.length != user.length) return false;
        return this.solution.sort().join(",") == user.sort().join(",");
      }

      // local function
      function _isCorrect(_id) {
        if (owner.solution == null || owner.solution.length <= 0) return null;

        for (let i=0; i < owner.solution.length; ++i) {
          if (parseInt(owner.solution[i]) == _id + 1) return true;
        }

        return false;
      }

      function _setOX(_$m, _o) {
        _$m = utilx.check$(_$m);
        if (utilx.exist$(_$m)) return;

        switch (_o) {
          // wrong
          case 0:
            _$m.removeClass(_C.x(_C.correct));
            _$m.addClass(_C.x(_C.wrong));
            break;
          // correct
          case 1:
            _$m.addClass(_C.x(_C.correct));
            _$m.removeClass(_C.x(_C.wrong));
            break;
          // reset
          default:
            _$m.removeClass(_C.x(_C.correct));
            _$m.removeClass(_C.x(_C.wrong));
        }
      }
    }

    // 답안 구하기
    function getValue() {
      let owner = this;
      let a = [];
      $(this.itemList).each(function(_idx, _m) {
        if($(this).isActive$()) {
          a.push(_idx + owner.first);
          if(owner.isRadio) return false;
        }
      });

      return owner.isRadio ? (a.length == 1 ? a[0] : -1) : a;
    }

    // 정답 보이기
    function showAnswer(_answer) {
      const owner = this;

      if(_answer != null) owner.solution = utilx.toArray(_answer);
      
      if (owner.isDisable) return;
      if (owner.itemList == null || owner.itemList.length <= 0) return;
      if (owner.solution != null) {
        if (Array.isArray(owner.solution) && owner.solution.length <= 0) return;
        else if (!isNaN(owner.solution) && owner.solution <= 0) return;
      }

      $(owner.itemList).each(function (_idx, _m) {
        if (utilx.exist$($(this))) {
          if (owner.isRadio) {
            if (_idx == owner.solution - 1) {
              // 정답을 선택했으면 맞았다는 표시
              if ($(this).isActive$()) $(this).addClass(_C.x(_C.correct));
              // 정답 표시
              $(this).addClass(_C.x(_C.answer));
            }
            // 정답이 아닌데 선택했으면 틀렸다는 표시
            else if ($(this).isActive$()) $(this).addClass(_C.x(_C.wrong));
          }
          else {
            let ox = -1;
            if(_isCorrect(_idx)) ox = $(this).isActive$() ? 1 : 0;
            else ox = $(this).isActive$() ? 0 : -1;
            _setOX($(this), ox);
          }
        }
      });

      // local function
      function _isCorrect(_id) {
        if (owner.solution == null || owner.solution.length <= 0) return null;

        for (let i=0; i < owner.solution.length; ++i) {
          if (parseInt(owner.solution[i]) == _id + 1) return true;
        }

        return false;
      }

      function _setOX(_$m, _o) {
        _$m = utilx.check$(_$m);
        if (!_X.exist$(_$m)) return;

        switch (_o) {
          // wrong
          case 0:
            _$m.removeClass(_C.x(_C.correct));
            _$m.addClass(_C.x(_C.wrong));
            break;
          // correct
          case 1:
            _$m.addClass(_C.x(_C.correct));
            _$m.removeClass(_C.x(_C.wrong));
            break;
          // reset
          default:
            _$m.removeClass(_C.x(_C.correct));
            _$m.removeClass(_C.x(_C.wrong));
        }
      }
    }

    // private
    // 클릭 이벤트
    function _setClick(_idx) {
      const owner = this;
      let $m;
      if(_idx instanceof jQuery) $m = _idx;
      else if(!isNaN(_idx)) $m = this.itemList.eq(_idx);
      else if(typeof _idx === "string") $m = utilx.exist$(_idx);

      if(utilx.exist$($m)) {
        // radio
        if(this.isRadio) {
          $(this.itemList).each(function () {
            $(this).removeActive$();
          });
          $m.addActive$();
        }
        // checkbox
        else {
          if($m.isActive$()) {
            $m.removeActive$();
          }
          else {
            if(owner.limit > 0) {
              if(owner.limit <= getValue.call(owner)) {
                owner.me.trigger(_E.overflow);
              }
              else {
                $m.addActive$();
              }
            }
          }
        }
      }
    }

    // 그룹 처리
    function _setGroupClick(_idx) {
      const owner = this;
      let $m;
      if(_idx instanceof jQuery) $m = _idx;
      else if(!isNaN(_idx)) $m = this.itemList.eq(_idx);
      else if(typeof _idx === "string") $m = utilx.exist$(_idx);

      if(utilx.exist$($m)) {
        let id = $m.index()+1;
        let list;

        $m.addActive$();

        for(let i=0; i<owner.groupList.length; ++i) {
          if(owner.groupList[i].split(",").includes(String(id))) {
            list = owner.groupList[i].split(",");
            break;
          }
        }

        if(list != null && list.length > 0) {
          for(let i=0; i<list.length; ++i) {
            let j=parseInt(list[i]);
            if(j!=id) {
              let $o = owner.itemList.eq(j-1);
              if(utilx.exist$($o)) $o.removeActive$();
            }
          }
        }
      }
    }

    // keyboard event
    function _onKey(e) {
      const owner = this;
      const $p = owner.me.parent();

      if(!owner.isDisable && owner.itemList != null && $p.is(":visible")) {
        let id = -1;
        if(e.which >= 49 && e.which <= 49 + 9) id = e.which - 49;
        else if(e.which >= 97 && e.which <= 97 + 9) id = e.which - 97;
        else if(e.which == 48 || e.which == 96) id = 9;
        else if(e.which == 37 || e.which == 79) id = 0;
        else if(e.which == 39 || e.which == 88) id = owner.itemList.length-1;

        if(id>-1 && id<owner.itemList.length) $(owner.itemList).eq(id).trigger(_E.click);
      }
    }

    return BaseUI.extend({
      init: function (_element, _options) {
        this._super(_element, _options);

        // 변수 초기화
        this.first = 1;
        this.limit = 0;
        this.childrenName = "li";

        this.itemList = [];
        this.solution = [];
        this.isRadio = true;
        this.isDisable = false;

        initModule.call(this);
      },
      reset: reset,
      destroy: function () {
        destroy.call(this);
        
        $(FrameWork.wrapElement).off(click);
        if(this._super) this._super();
      },
      check: function(_callback) {
        if(_callback != null && typeof _callback === "function") {
          _callback(check.call(this));
        }
      },
      showAnswer: showAnswer,
      getValue: function(_callback) {
        if(_callback != null && typeof _callback === "function") {
          _callback(getValue.call(this));
        }
      },
      getAnswer: function(_callback) {
        if(_callback != null && typeof _callback === "function") {
          _callback(this.solution);
        }
      },
      setDisable: function(_b) {
        this.isDisable = _b;
      },
    });
  })();

  QuizCheckbox.DEFAULT = {
    answer: [],
    multi: false,
    limit: 0,

    config: null,
    item: "li",
    secret: false,
    checkResult: true
  }
  QuizCheckbox.selector = "quiz-checkbox";

  function Plugin(_option, _params) {
    let _dataKey = QuizCheckbox.selector;

    return this.each(function () {
      var $this = $(this);
      var data = $this.data(_dataKey);
      var options = $.extend(
        {},
        QuizCheckbox.DEFAULT,
        typeof _option == "object" && _option
      );

      if (!data || typeof data == "string")
        $this.data(_dataKey, (data = new QuizCheckbox($this, options)));
      if (typeof _option === "string" && typeof data[_option] === "function") data[_option](_params);
    });
  }

  window.QuizCheckbox = QuizCheckbox;
  $.fn.quizCheckbox = Plugin;
  $.fn.quizCheckbox.Constructor = QuizCheckbox;

  // FrameWork에 등록
  let selector = "data-" + QuizCheckbox.selector;
  FrameWorkPlus.add(selector, "quizCheckbox");

})(jQuery);


/**
 * QuizInput
 */
(function ($) {
  "use strict";

  var QuizInput = QuizInput || (function () {
    const _E = {
      click: click || "click",
      typing: "change keyup paste",
      input: "change keydown keyup paste input",
      check: "check",
      active: "active",
      ime: "ime"
    }

    const _C = {
      correct: ".correct",
      wrong: ".wrong",
      answer: ".answer",

      x: function(_key) {
        if (typeof _key !== "string") return _key;
        _key = String(_key).replace(/(^\s*)|(\s*$)/g, "");
        return (String(_key).charAt(0) == "." || String(_key).charAt(0) == "#") ? _key.substring(1) : _key;
      }
    }

    const _A = {
      _limit: "data-limit",
      _answer: "data-answer",
      _group: "data-group",
      _type: "data-type",
      rows: "rows",
      readonly: "readonly",
      user_value: "user-value",
      solution: "solution"
    }

    const NULL = "-+-";

    function initModule() {
      const owner = this;
      owner.me = $(owner.element);

      console.log("[QuizInput.init]", QuizInput.selector);

      let solution = [];

      // options 정리
      if(owner.options.config != null) {
        let config = owner.options.config;
        if(typeof config === "string") {
          config = utilx.trim(config);
          if(config.charAt(0) == "$") config = config.substring(1);
          config = window[config];
        }
        if(config != null && typeof config === "object") {
          for(let k in config) owner.options[k] = config[k];
        }
      }

      // check할 때 개체에 .correct/.wrong 붙이기
      owner.checkResult = utilx.checkValue(owner.options.checkResult) ? utilx.toBoolean(owner.options.checkResult) : false;

      // 정답을 input에 반영할지 여부
      owner.overwriteAnswer = utilx.checkValue(owner.options.overwriteAnswer)
        ? utilx.toBoolean(owner.options.overwriteAnswer)
        : true;

      // 정답
      if(owner.options.answer != null) solution = utilx.toArray(owner.options.answer);
      // 글자수 제한
      owner.limit = utilx.checkValue(owner.options.limit)
        ? parseInt(owner.options.limit)
        : 0;
      // textarea 스크롤 안되게 막기
      owner.noscroll = utilx.checkValue(owner.options.noscroll)
        ? utilx.toBoolean(owner.options.noscroll)
        : false;
      // 까다롭게 확인할지 여부. 대소문자, 빈칸도 비교
      owner.isStrict = utilx.checkValue(owner.options.strict)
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
      // 한 글자라도 입력했는지 확인할지 여부 (trigger("active"))
      owner.checkTyping = utilx.checkValue(owner.options.checkTyping)
        ? utilx.toBoolean(owner.options.checkTyping)
        : false;
      // enter키를 받으면 바로 정답 체크
      owner.checkEnter = utilx.checkValue(owner.options.checkEnter)
        ? utilx.toBoolean(owner.options.checkEnter)
        : true;
      // 구분자
      owner.split = owner.options.split != null ? owner.options.split : "|";

      // item 정리
      owner.itemList = owner.me.find(owner.childrenName);
      if(owner.itemList != null && owner.itemList.length > 0) {
        $(this.itemList).each(function (_idx, _m) {
          // placeholder 문구 일괄 관리
          if (!$(this).hasAttr$("placeholder")) $(this).attr("placeholder", owner.placeholder);

          // 답안 처리
          if($(this).hasAttr$(_A._answer) && utilx.trim($(this).attr(_A._answer)) != "") {
            $(this).data(_A.solution, utilx.trim($(this).attr(_A._answer)));
            if(owner.options.secret) $(this).removeAttr(_A._answer);
          }
          else if(solution.length > _idx && solution[_idx] != null) $(this).data(_A.solution, solution[_idx]);
          
          if($(this).is("input:text")) { // input:text
            // 자동 완성 기능 제거
            if (!$(this).hasAttr$("autocomplete")) $(this).attr("autocomplete", "off");
            // 글자수 제한
            if ($(this).hasAttr$(_A._limit) &&
              parseInt($(this).attr(_A._limit)) > 0
            ) {
              utilx.limitInput($(this), parseInt($(this).attr(_A._limit)));
            }
            // 전체 속성 반영
            else if (owner.limit > 0) {
              utilx.limitInput($(this), owner.limit);
            }

            // 타입
            __setType($(this));
          }
          else if($(this).is("textarea")) { // textarea
            if ($(this).hasAttr$(_A._limit) &&
              parseInt($(this).attr(_A._limit)) > 0
            ) {
              utilx.limitTextarea($(this), $(this).attr(_A._limit));
            }
            else if ($(this).hasAttr$(_A.rows)) {
              utilx.limitTextarea($(this), $(this).attr(_A.rows));
            }
            else if (owner.noscroll) {
              utilx.limitTextareaHeight($(this));
            }
            else if (owner.limit > 0) {
              utilx.limitTextarea($(this), owner.limit);
            }

            // 타입
            __setType($(this));
          }
        });

        this.itemList.off(_E.typing).on(_E.typing, function (e) {
          if(owner.checkTyping && $(this).is(":visible") && $(this).val().length > 0) owner.me.trigger(_E.active);
          $(this).removeClass(_C.x(_C.wrong));
          if(owner.checkEnter && !owner.isDisable) {
            if(e.which == 13) owner.me.trigger(_E.check);
          }
        });
      }

      // init
      reset.call(owner);
      if(this.options.secret) this.me.attr(`data-${QuizInput.selector}`, "");

      // local callback
      function __setType(_$m) {
        if(!utilx.exist$(_$m)) return;

        let type = "";

        if(getOption.call(owner, _$m, "type") != null) type = getOption.call(owner, _$m, "type");
        else if(_$m.hasAttr$(_A._type)) type = _$m.attr(_A._type);

        switch(type.toLowerCase()) {
          case "number":
            _$m.off(_E.input).on(_E.input, function(e) {
              $(this).val($(this).val().replace(/[^0-9.\-]/g, '').replace(/(\..*)\./g, '$1'));
            });
            break;

          case "math":
            _$m.off(_E.input).on(_E.input, function(e) {
              $(this).val($(this).val().replace(/[^0-9. \+\-\*\/\%\=\<\>\(\)\{\}\[\]]/g, '').replace(/(\..*)\./g, '$1'));
            });
            break;

          case "korean":
          case "kor":
          case "ko":
            _$m.off(_E.input).on(_E.input, function(e) {
              $(this).val($(this).val().replace(/[a-z]/gi, ''));
              if(e.which>=65 && e.which<=90) owner.me.trigger(_E.ime);
            });
            break;
        }
      }
    }

    // public
    // 초기화
    function reset() {
      this.isDisable = false;
      
      if(this.itemList != null) {
        this.itemList.val("");
        this.itemList.data(_A.user_value, null);
        this.itemList.removeAttr(_A.readonly);
        this.itemList.removeClass(_C.x(_C.answer));
        this.itemList.removeClass(_C.x(_C.correct));
        this.itemList.removeClass(_C.x(_C.wrong));
      }
    }

    // 공장 초기화
    function destroy() {
      reset.call(this);
      if(this.itemList != null && this.itemList.length > 0) {
        this.itemList.off(_E.typing);
        this.itemList = null;
      }
    }

    // 정답 비교
    function check(_show) {
      let owner = this;

      if (this.itemList == null || this.itemList.length <= 0) return null;
        let _groupList = [];
        let _judge = true;

        for (let i = 0; i < this.itemList.length; ++i) {
          let _$m = $(this.itemList[i]);
          let _user = _wash(
            owner.isDisable && _$m.data(_A.user_value) != null
              ? _$m.data(_A.user_value)
              : _$m.val()
          );
          let _value = (_$m.data(_A.solution) != null ? _$m.data(_A.solution) : "");
          if (typeof _value === "string") _value = _wash(_value).split(owner.split);

          // 비교 시작
          // 답은 정해져 있지만, 순서가 상관없을 때. data-answer는 첫번째 항목에 지정
          if (_$m.hasAttr$(_A._group)) {
            let key = $.trim(_$m.attr(_A._group));
            let id = _getID(key, _groupList);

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
              if(_show) _$m.addClass(_C.x(_o ? _C.correct : _C.wrong));
            }
          }
          // 자유 답안: 무조건 true
          else if (_value == null || _value == "") _judge = _judge;
          // 중복 답안 가능
          else if (Array.isArray(_value)) {
            let _o = false;

            $(_value).each(function (_j, _n) {
              if (_compare(_user, _wash(_n))) _o = true;
            });
            _judge = _judge && _o;

            // 정오답 표시
            if(_show) _$m.addClass(_C.x(_o ? _C.correct : _C.wrong));
          }
          // 그 외: 답안과 일치 여부
          else {
            let _o = _compare(_user, _value);
            _judge = _judge && _o;

            // 정오답 표시
            if(_show) _$m.addClass(_C.x(_o ? _C.correct : _C.wrong));
          }

          if (!_show && !_judge) return false;
        }

        return _judge;

        // local function
        function _wash(_v) {
          if (owner.exceptionList != null && owner.exceptionList.length > 0) {
            for (let i = 0; i < owner.exceptionList.length; ++i) {
              if (owner.exceptionList[i] != null) {
                _v = _v.replace(RegExp(owner.exceptionList[i], ig), "");
              }
            }
          }
          // trim만 시행
          if (owner.isStrict) {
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

        function _getID(_key, _list) {
          if (_list == null || _list.length <= 0) return -1;
          for (let i = 0; i < _list.length; ++i) {
            if (_list[i] && _list[i].key == _key) return i;
          }
          return -1;
        }
    }

    // 답안 구하기
    function getValue() {
      let a = [];
      $(this.itemList).each(function(_idx, _m) {
        a.push($(this).val());
      });

      return a.length == 1 ? a[0] : a;
    }

    // 정답 보이기
    function showAnswer() {
      const owner = this;

      if (owner.isDisable) return;
      if (owner.overwriteAnswer) check.call(owner, true);

      let group = [];

      owner.itemList.each(function (_idx, _m) {
        $(this).data(_A.user_value, $.trim($(this).val()) == "" ? NULL : $(this).val());

        // group
        if ($(this).hasAttr$(_A._group)) {
          if (group.length <= 0) {
            if ($(this).data(_A.solution) != null) {
              group.push({
                key: $(this).attr(_A._group),
                data: _convertGroupValue($(this).data(_A.solution)),
              });

              if(owner.overwriteAnswer) {
                $(this).val(_getGroupValue(group[0]));
                $(this).addClass(_C.x(_C.answer));
              }
            }
          }
          else {
            let _none = true;
            for (let i = 0; i < group.length; ++i) {
              if (
                group[i] != null &&
                group[i].key == $(this).attr(_A._group)
              ) {
                _none = false;

                if(owner.overwriteAnswer) {
                  $(this).val(_getGroupValue(group[i]));
                  $(this).addClass(_C.x(_C.answer));
                }
                break;
              }
            }

            if (_none) {
              if ($(this).data(_A.solution) != null) {
                group.push({
                  key: $(this).attr(_A._group),
                  data: _convertGroupValue($(this).data(_A.solution)),
                });
              }

              if(owner.overwriteAnswer) {
                $(this).val(_getGroupValue(group[group.length - 1]));
                $(this).addClass(_C.x(_C.answer));
              }
            }
          }
        }
        // 일반
        else if($(this).data(_A.solution) != null) {
          let value = $.trim($(this).data(_A.solution));

          if(owner.overwriteAnswer) {
            $(this).val(
              value.indexOf(owner.split) >= 0
                ? value.split(owner.split)[0]
                : value
            );
            $(this).addClass(_C.x(_C.answer));
          }
        }
      });

      // local function
      function _getGroupValue(_data) {
        if (_data != null && _data.data != null && _data.data.length > 0)
          return _data.data[0];
        return "";
      }

      function _convertGroupValue(_v) {
        return _v.split(owner.split);
      }
    }

    // 첫번째 입력 개체에 포커스 주기
    function setFocus(_id) {
      if(_id == null) _id = 0;
      if(this.itemList != null) {
        if(_id < 0) {
          $(this.itemList).each(function(_idx, _m) {
            $(this).blur();
          });
        }
        if(_id >= 0 && _id < this.itemList.length) this.itemList[_id].focus();
      }
    }

    // input에 할당한 'data-option'의 속성에서 값 구하기
    function getOption(_$m, _option, _attr) {
      if(_$m == null || !utilx.exist$(utilx.check$(_$m))) return null;
      _$m = utilx.check$(_$m);

      if(_attr == null) {
        if(_option != null && utilx.trim(_option).indexOf("data-") == 0 && _$m.attr(utilx.trim(_option)) != null) return _$m.attr(utilx.trim(_option));
        else _attr = "data-option";
      }

      _attr = utilx.trim(_attr);
      if(_$m.attr(_attr) == null) return null;
      if(_$m.attr(_attr).indexOf(";") < 0) return _option == null ? _$m.attr(_attr) : null;

      let o = utilx.styleToJson(_$m.attr(_attr)); 
      return o != null ? o[utilx.trim(_option)] : null;
    }

    // private
    
    return BaseUI.extend({
      init: function (_element, _options) {
        this._super(_element, _options);

        // 변수 초기화
        this.limit = 0;
        this.noscroll = false;
        this.isStrict = false;
        this.compareType = 0;
        this.exceptionList = null;

        this.split = "|";
        this.placeholder = "";
        this.checkTyping = false;
        this.checkEnter = true;
        this.childrenName = "textarea, input:text";

        this.itemList = [];
        this.isDisable = false;

        initModule.call(this);
      },
      reset: reset,
      destroy: function () {
        destroy.call(this);
        
        $(FrameWork.wrapElement).off(click);
        if(this._super) this._super();
      },
      check: function(_callback) {
        if(_callback != null && typeof _callback === "function") {
          _callback(check.call(this, this.checkResult));
        }
      },
      showAnswer: showAnswer,
      getValue: function(_callback) {
        if(_callback != null && typeof _callback === "function") {
          _callback(getValue.call(this));
        }
      },
      getAnswer: function(_callback) {
        if(_callback != null && typeof _callback === "function") {
          if(this.itemList != null && this.itemList.length > 0) {
            let t = [];
            this.itemList.each(function(_idx, _m) {
              if($(this).data(_A.solution) != null) t[_idx] = $(this).data(_A.solution);
            });

            _callback(t);
          }
        }
      },
      setDisable: function(_b) {
        if(this.isDisable = _b) {
          $(this.itemList).each(function() {
            $(this).data(_A.user_value, ($(this).val() != null && utilx.trim($(this).val()) != "") ? utilx.trim($(this).val()) : null);
            $(this).attr(_A.readonly, true);
            $(this).blur();
          });
        }
        else {
          $(this.itemList).each(function() {
            $(this).removeAttr(_A.readonly);
          });
        }
      },
      setFocus: setFocus
    });
  })();

  QuizInput.DEFAULT = {
    answer: [],
    config: null,
    checkTyping: false,
    checkEnter: true,
    secret: false,
    checkResult: true
  }
  QuizInput.selector = "quiz-input";

  function Plugin(_option, _params) {
    let _dataKey = QuizInput.selector;

    return this.each(function () {
      var $this = $(this);
      var data = $this.data(_dataKey);
      var options = $.extend(
        {},
        QuizInput.DEFAULT,
        typeof _option === "object" && _option
      );

      if (!data || typeof data == "string")
        $this.data(_dataKey, (data = new QuizInput($this, options)));
      if (typeof _option === "string" && typeof data[_option] === "function") data[_option](_params);
    });
  }

  window.QuizInput = QuizInput;
  $.fn.quizInput = Plugin;
  $.fn.quizInput.Constructor = QuizInput;

  // FrameWork에 등록
  let selector = "data-" + QuizInput.selector;
  FrameWorkPlus.add(selector, "quizInput");

})(jQuery);