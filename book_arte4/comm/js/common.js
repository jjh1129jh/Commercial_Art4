/**************************************** */
/*** common.js (전자저작물 구축용 함수) *** */
/*** ver: 1.0.0 ************************* */
/*** date: 2023.03.28 ******************* */
/**************************************** */


/******************************************** */
/*** 각종 애니메이션 제어 함수 모음 *********** */
/*** 클래스나 다른 장치없이 일반 함수처럼 사용 ***/
/******************************************** */

// 애니메이션 이벤트 추가 함수 (1016_3)
// 지원 버튼: spk, btnAct, qBox
// (1015: clear 외부 함수 추가(callback function을 실행하지 않고 초기화 하는 함수)
// (1016_1: callback 함수에 3번째 인자로 ani추가. ani는 btn, mp4, mp3 정보 등을 담는다)
// (1016_2: control 함수 내의 callback 함수를 가장 먼저 호출하도록 위치 변경)
// (1016_3: 여러 개의 mp3 파일 재생 기능 탑재)
// (1028: spk 버튼이랑 mp4가 같이 있는 경우에 대한 mp4 finish 이벤트 추가)
// (1104: 반환값에 ani object 담음. 외부에서 활용할 때 유용함)

function setAnimationEvents(arrAni, callback) {
  var ret = [];

  arrAni.forEach(function (ani, idx) {
    var play = false;
    var isSpkBtn = ani.btn.hasClass('spk');
    var isActBtn = ani.btn.hasClass('btnAct');
    var isQBox = ani.btn.hasClass('qBox');
    var cnt = 0;
    var timer = "";
    var t = 0;
    function aniControl(p) {
      // MP4 또는 MP3 제어
      if (ani.mp4) ani.mp4.videoControl('stop').find(".poster").show();
      if (ani.mp3) {
        if (Array.isArray(ani.mp3)) ani.mp3.forEach(function (elem) { elem.audioControl('stop'); });
        else ani.mp3.audioControl('stop');
      }
      if (p) {
        if (ani.mp4) ani.mp4.videoControl('play');
        if (ani.mp3) {
          if (Array.isArray(ani.mp3)) ani.mp3[0].audioControl('play');
          else ani.mp3.audioControl('play');
        }
      }

      // 그림 제어
      if (ani.img) ani.img.toggleClass('active', p);
      if (ani.img2) ani.img2.toggleClass('active', p);
      if (ani.imgs) {//여러개 순차적 실행
        if (!p) {//초기화
          ani.imgs.forEach(function (elem) {
            if (elem.length > 1) {

              if (elem instanceof jQuery) {
                elem.each(function (index, item) {
                  $(item).toggleClass('active', p);
                })
              } else {
                elem.forEach(function (entity) {
                  entity.toggleClass('active', p);
                });
              }

            } else {
              elem.toggleClass('active', p);
            }
          });
          clearInterval(timer);

          cnt = 0;
        } else {
          // console.log(ani.imgs);
          //t값 배열 체크
          if(Array.isArray(ani.t)){//배열이면
            if(ani.t.length != ani.imgs.length){
              console.log("타임갯수와 영영갯수가 다릅니다.");
              return false;
            }else{
              t = ani.t[cnt];
              var myInterval = function(){
                t = ani.t[cnt+1];//타임값 조정
                clearInterval(timer);

                if (ani.imgs[cnt].length > 1) {
                  if (ani.imgs[cnt] instanceof jQuery) {
                    ani.imgs[cnt].each(function (index, elem) {
                      $(elem).toggleClass('active', p);
                    })
                  } else {
                    ani.imgs[cnt].forEach(function (elem) {
                      elem.toggleClass('active', p);
                    });
                  }
                } else {
                  ani.imgs[cnt].toggleClass('active', p);
                }
                cnt++;
                if (cnt == ani.imgs.length) {
                  clearInterval(timer);
                  cnt = 0;
                }else{
                  timer = setInterval(myInterval, t);
                }
              }

              timer = setInterval(myInterval, t);
            }
          }else{
            t = ani.t;
            timer = setInterval(function () {
              if (ani.imgs[cnt].length > 1) {
                if (ani.imgs[cnt] instanceof jQuery) {
                  ani.imgs[cnt].each(function (index, elem) {
                    $(elem).toggleClass('active', p);
                  })
                } else {
                  ani.imgs[cnt].forEach(function (elem) {
                    elem.toggleClass('active', p);
                  });
                }
              } else {
                ani.imgs[cnt].toggleClass('active', p);
              }
              cnt++;
              if (cnt == ani.imgs.length) {
                clearInterval(timer);
                cnt = 0;
              }
            }, t)
          }


        }
      }

      if (ani.target) {//mp4 time 제어 arry index 순으로 비교
        ani.target.forEach(function (targetElem) {
          var index = ani.target.findIndex(function (f) { return f == targetElem });

          if (ani.btn.hasClass('btnReset') === true || ani.btn.hasClass('active') === true) {
            targetElem.removeClass('active');
            if (ani.mp3) {
              ani.mp3.on('section', function (e, idx) {
                if (idx === (index + 1)) {
                  targetElem.addClass('active');
                }
              })
            } else {
              ani.mp4.on('section', function (e, idx) {
                if (idx === (index + 1)) {
                  targetElem.addClass('active');
                }
              })
            }
          } else {
            targetElem.removeClass('active');
          }
        })

        // ani.target.forEach( function ( targetElem ) {
        //     if ( ani.btn.hasClass('btnReset') === true || ani.btn.hasClass('active') === true) {
        // 		targetElem.removeClass('active');
        //         if (ani.mp3) {
        // 			ani.mp3.on('section', function ( e, idx ) {
        //                 if ( idx === (targetElem.index()+1) ) {
        // 					targetElem.addClass('active');
        // 				}
        // 			})
        // 		}else{
        // 			ani.mp4.on('section', function ( e, idx ) {
        // 				if ( idx === (targetElem.index()+1) ) {
        // 					targetElem.addClass('active');
        // 				}
        // 			})
        // 		}
        //     }else {
        //       targetElem.removeClass('active');
        //     }
        // })
      }
    }

    function btnControl(p) {
      if (isSpkBtn) { // spk 버튼일 때
        ani.btn.toggleClass('active', p);
      }
      if (isActBtn) { // act 버튼일 때
        ani.btn.toggleClass('btnAct', !p);
        ani.btn.toggleClass('btnReset', p);
      }
      if (isQBox) { // qBox 일 때
        ani.btn.toggleClass('active', p);
      }
    }

    function control(p) {
      if (callback) callback(p, idx, ani);
      btnControl(p);
      aniControl(p);
    }

    // 버튼 이벤트 설정
    if (ani.btn) {
      ani.btn.on('click', function (e) {
        if (ani.onlyPlay) play = true; // onlyPlay가 true이면 play flag를 toggle하지 않는다.
        else play = !play; // toggle play

        control(play);
      });
    }

    // mp3와 spk버튼이 같이 있을 때
    if (ani.mp3 && isSpkBtn) {
      if (Array.isArray(ani.mp3)) { // mp3 파일 여러개를 순차적으로 재생
        for (var i = 0; i < ani.mp3.length - 1; i++) {
          ani.mp3[i].on('finish', function (idx) {
            return function (e) {
              ani.mp3[idx + 1].audioControl('play');
            };
          }(i));
        }
        ani.mp3[ani.mp3.length - 1].on('finish', function (e) {
          play = false;
          btnControl(play);
        });
      } else { // mp3 파일이 하나일 때
        ani.mp3.on('finish', function (e) {
          play = false;
          btnControl(play);
        });
      }
    }

    // mp4와 spk버튼이 같이 있을 때, 그리고 mp3는 없을 때
    if (ani.mp4 && !ani.mp3 && isSpkBtn) {
      ani.mp4.on('finish', function () {
        play = false;
        btnControl(play);
      });
    }

    // 외부에서 버튼을 제어하기 위해 메서드를 리턴함
    ret.push({
      set: function () {
        play = true;
        control(play);
      },
      reset: function () {
        play = false;
        control(play);
      },
      toggle: function (t) {
        if (t) this.set();
        else this.reset();
      },
      clear: function () {
        // do not call callback function
        play = false;
        btnControl(false);
        aniControl(false);
      },
      ani: ani,
    });
  });

  return ret;
}

// 스와이퍼나 탭 인덱스 변경 시 애니메이션을 초기화해주는 함수.
// setAnimationEvents의 반환값 retAni를 인자로 넣어주면 내부적으로 reset 함수를 각각 호출한다.
function setAnimationResetEvents(retAni) {
  var $sw = $('.swiper');
  var $tm = $('.tabmenu');

  if ($sw) {
    $sw.each(function (index, item) {
      $(item).data('swiper').on('slideChange', function () {
        if ( retAni ) {
          resetAnimations(retAni);
        }
        initTab()
        resetDimmer($sw)
      });
    });
  }

  if ($tm) {
    $tm.on('change', function () {
      if ( retAni ) {
        resetAnimations(retAni);
      }
      resetDimmer($tm)
    });
  }
}

function resetDimmer( $trigger ) {
  var $dimmer = $trigger.closest('.con_contents').find('.button.dimmer')
  if ( $dimmer.length > 0 ) {
    $dimmer.removeClass('active')
    $dimmer.each( ( index, item ) => {
      $target = $( $(item).data('target') );
      $target.removeClass('active');
    })
  }
}
function resetAnimations(retAni) {
  retAni.forEach(function (elem) {
    elem.reset();
  });
}

// spk 버튼 오디오 이벤트 설정
function setSpkBtnAudioEvent(spk, mp3s) {
  var playing = false;

  function stopAllMp3s(mp3s) {
    mp3s.forEach(function (elem) {
      elem.audioControl('stop');
    });
  }

  function control(spk, mp3s, p) {
    stopAllMp3s(mp3s);
    spk.toggleClass('active', p);

    if (p) mp3s[0].audioControl('play');
  }
  for (var i = 0; i < mp3s.length - 1; i++) {
    mp3s[i].on('finish', function (idx) {
      return function (e) {
        mp3s[idx + 1].audioControl('play');
        console.log(mp3s);
      };
    }(i));
  }
  mp3s[mp3s.length - 1].on('finish', function (e) {
    playing = false;
    spk.removeClass('active');
  });

  spk.on('click', function (e) {
    playing = !playing;
    control(spk, mp3s, playing);
  });


  return {
    reset: function () {
      playing = false;
      control(spk, mp3s, playing);
    }
  };
}

// 함수들을 순차적으로 실행
function exeSequentially(functions) {
  var t = 0;
  var timeouts = [];

  functions.forEach(function (e) {
    timeouts.push(setTimeout(e.func, t));
    t += e.time;
  });

  return timeouts;
}

// content, slide 내 작은 탭
function subTabCont(base) {
  var $tab = base.find(".js-tab");
  var $cont = base.find(".js-cont");
  var $currentCont;
  $tab.on("change", function (e, data) {
    var idx = data.idx - 1;
    $cont.hide();
    $currentCont = $cont.eq(idx);
    $currentCont.fadeIn();
    if ($(".btnSolve-area")) $(".btnSolve-area>div").hide().eq(idx).show();
  });
}

// 탭 메뉴 이벤트 등록 함수
function setSubTabEvent(tabmenu, tabtarget, callback) {
  var prevTab = 0;
  var currTab = 0;

  tabtarget.forEach(function (elem) {
    elem.hide();
  });
  tabtarget[currTab].show();

  // 탭 번호 바뀔 때
  tabmenu.on('change', function (e, data) {
    prevTab = currTab;
    currTab = data.idx - 1;
    tabtarget[prevTab].hide();
    tabtarget[currTab].fadeIn(250);

    if (callback) {
      callback(prevTab, currTab);
    }
  });
}

// 정답 보기 버튼 이벤트 설정
function setBtnShowAnsEvent(btn, callback) {
  var show = false;

  btn.on('click', function (e) {
    show = !show;

    btn.toggleClass('answer-btn', !show);
    btn.toggleClass('reset-btn', show);

    if ($(this).hasClass("js-ex")) {
      if (show) {
        btn.find('span').text('예시 가리기');
      } else {
        btn.find('span').text('예시 보기');
      }
    } else {
      if (show) {
        btn.find('span').text('다시 하기');
      } else {
        btn.find('span').text('정답');
      }
    }
    callback(show);
  });
}

// :has 패치용 스크립트
( () => {
  if($(this).hasClass('con_body')){
    var conBody = document.querySelector('.con_body')
    if ( conBody.querySelector('.con_head') ) {
      // console.log('Hit!')
      conBody.classList.add('con_body__first-learn')
    }

    var mainQuestionArr = document.querySelectorAll('.mainQuestion')
    mainQuestionArr.forEach( ( mq ) => {
      var bulletClassNameArr = ['list-num', 'ico-activity', 'ico-check', 'fraction']
      bulletClassNameArr.forEach( ( bulletClassName ) => {
        if ( mq.querySelector(`.${bulletClassName}`) ) {
          mq.classList.add(`mq__${bulletClassName}`)
        }
      })
    })
  }

})();

// 모달 제어
var modalCtrl = () => {
  var triggerArr = document.querySelectorAll('.btn-modal');
  triggerArr.forEach(( trigger ) => {
    if ( trigger.dataset.target !== '' && trigger.dataset.target !== null && trigger.dataset.target !== undefined ) {
      var target = document.querySelector( trigger.dataset.target );
      var btnClose = target.querySelector('.btn-close');
      var swiperBtnArr = document.querySelectorAll('.swiperBtn');
      trigger.addEventListener('click', () => {
        if ( swiperBtnArr.length > 0 ) {
          swiperBtnArr.forEach(( swiperBtn ) => {
            swiperBtn.classList.add('disabled');
          })
        }
        target.classList.add('active');
      })
      btnClose.addEventListener('click', () => {
        if ( swiperBtnArr.length > 0 ) {
          swiperBtnArr.forEach(( swiperBtn ) => {
            swiperBtn.classList.remove('disabled');
          })
        }
        target.classList.remove('active');
      })
    }
  })
}
modalCtrl();

// 페이지 내 탭 기능
function setTabFeature ( retAni ) {
  var tabWrapArr = document.querySelectorAll('.tab-wrap')
  if ( tabWrapArr ) {
    tabWrapArr.forEach( ( tabWrap ) => {
      setTabBtnArr( tabWrap )
      var tabBodyArr = tabWrap.querySelectorAll('.tab-body-wrap > li')
      var tabBtnArr = tabWrap.querySelectorAll('.tab-btn-wrap > li')
      setClassByIndex( tabBtnArr, 'tab-btn' )
      setClassByIndex( tabBodyArr, 'tab-body' )
      tabBodyArr[0].classList.add('active')
      tabBtnArr.forEach( ( tabBtn, index ) => {
        tabBtn.addEventListener('click', ( event ) => {
          var btnAns = tabBodyArr[index].querySelector('.btnShowAns')
          if ( !tabBtn.classList.contains('active') ) {
            setOnlyActiveByIndex( tabBtnArr, index )
            setOnlyActiveByIndex( tabBodyArr, index )

            // 탭 내부 리셋 ( 탭 초기화는 아래 setTabBtnArr() 참고 )
            if ( retAni ) {
              // resetAnimation 대상이 명시적인 경우
              resetAnimations(retAni);
            } else if ( btnAns ) {
              // 정답 버튼이라도 있는 경우
              if ( btnAns.classList.contains('answer-btn') ) {
                btnAns.click()
              }
              btnAns.click()
            } else if ( !btnAns ) {
              // 정답 버튼도 없는 경우
              var jsTargArr = tabBodyArr[index].querySelectorAll('.js-targ')
              jsTargArr.forEach( ( jsTarg ) => {
                // 탭 바뀔 때 날릴 class 목록으로 관리
                var classArr = ['active', 'dimmer']
                classArr.forEach( ( classEntity ) => {
                  jsTarg.classList.remove( classEntity )
                })
              })
            }
          }
        })
      })
    })
  }
  function setTabBtnArr ( tabWrap ) {
    //console.log( tabWrap )
    var tabBodyArr = tabWrap.querySelectorAll('.tab-body-wrap > li')
    var tabBtnWrap = document.createElement('ul')
    tabBtnWrap.classList.add('tab-btn-wrap')
    for ( var i = 0; i < tabBodyArr.length; i++ ) {
      var tabBtn = document.createElement('li')
      tabBtn.innerText = i + 1
      if ( i === 0 ) {
        tabBtn.classList.add('active')
      }
      tabBtnWrap.append( tabBtn )
    }
    tabWrap.prepend( tabBtnWrap )
  }
  function setClassByIndex ( elemArr, className ) {
    elemArr.forEach( ( elem, index ) => {
      elem.classList.add(`${className}`)
      elem.classList.add(`${className}-${index + 1}`)
    })
  }
  function setOnlyActiveByIndex ( elemArr, index ) {
    elemArr.forEach( ( elem ) => {
      elem.classList.remove('active')
    })
    elemArr[index].classList.add('active')
  }
}
setTabFeature();
function initTab () {
  var tabWrapArr = document.querySelectorAll('.tab-wrap')
  if ( tabWrapArr ) {
    tabWrapArr.forEach( ( tabWrap ) => {
      var tabBtnArr = tabWrap.querySelectorAll('.tab-btn-wrap > li')
      tabBtnArr[0].click();
    })
  }
}


// 정답 보기
function setShowAnsEvent($container, $btnShowAns) {
  var $btn = $container.find('.js-targ');
  var $ans = $btn.filter('.ans');

  $btnShowAns.bind('control', function (e, p) {
    $(this).toggleClass('answer-btn', !p);
    $(this).toggleClass('reset-btn', p);

    if ($(this).hasClass("js-ex")) {
      if (p) {
        $(this).children('span').text('다시 하기');
      } else {
        $(this).children('span').text('예시');
      }
    } else if ($(this).hasClass("js-etc")) {
      var arrTxt = $(this).data("txt").split(",");
      var _this = $(this);
      if (p) {
        _this.children('span').text(arrTxt[1]);
      } else {
        setTimeout(function () {
          _this.children('span').text(arrTxt[0]);
        }, 200)
      }
    } else {
      if (p) {
        $(this).children('span').text('다시 하기');
      } else {
        $(this).children('span').text('정답');
      }
    }



  });

  $btn.on('click', function () {
    var togg = '';
    if ($ans.length >= 1) {
      togg = ($ans.filter('.active').length == $ans.length);
    } else {
      togg = ($btn.filter('.active').length == $btn.length);
    }

    $btnShowAns.trigger('control', togg);
  });

  $btnShowAns.on('click', function () {
    var togg = $(this).hasClass('answer-btn');

    $btn.removeClass('active');
    if (togg) {
      if ($ans.length >= 1) {
        $ans.addClass('active');
        $btn.addClass('active');
      } else {
        $btn.addClass('active');
      }
    }
    $(this).trigger('control', togg);
  });
}

function selectAllSeq(container) {
  container = container[0];
  //var seqArr = container.querySelectorAll('.sequence');
  var seqArr = container.querySelectorAll('*[data-sequence]');
  if(seqArr == null || seqArr.length <= 0) {
    seqArr = container.querySelectorAll('*[data-p5play]');
  }
  var result = [];
  seqArr.forEach(function (seq) {
    result.push($(seq));
  })
  return result;
}

// 시퀸스, 오디오, 스크립트 작동 (학습 목표, 생각 열기)
function setSeqAudioEvents(arrElem) {
  var classAudioControl = $('.audio-control');
  //var classSequence = $('.sequence');
  var classSequence = $('*[data-sequence]');
  if(classSequence.length <= 0) {
    classSequence = $('*[data-p5play]');
  }

  arrElem.forEach(function (elem) {
    if (elem.script !== undefined) {
      elem.spk.css({ opacity: '1', visibility: 'visible' });
      elem.script.css({ opacity: '0', visibility: 'hidden' });
      elem.spk.closest('.btn-wrap').show();
    }

    elem.spk.on('click', function (e) {
      classAudioControl.audioControl('stop');
      p5Util.do(classSequence, 'stop');

      if (elem.script !== undefined) {
        console.log(elem.script);
        elem.spk.css({ opacity: '0', visibility: 'hidden' });
        elem.script.css({ opacity: '1', visibility: 'visible' });
        elem.spk.closest('.btn-wrap').hide();
      }

      // console.log(elem.spk);

      if (elem.spk.hasClass('active') === true || elem.script !== undefined) {
        elem.audio.audioControl('play');
        if (elem.seq) {
          for (var i = 0; i < elem.seq.length; i++) {
            p5Util.do(elem.seq[i], 'play');
          }
        }
      }

    });

    if (elem.script !== undefined) {
      elem.script.on('click', function (e) {
        classAudioControl.audioControl('stop');
        p5Util.do(classSequence, 'stop');

        elem.audio.audioControl('play');
        if (elem.seq) {
          for (var i = 0; i < elem.seq.length; i++) {
            p5Util.do(elem.seq[i], 'play');
          }
        }
      });
    };

    elem.audio.on('finish', function (e) {
      if (elem.seq) {
        for (var i = 0; i < elem.seq.length; i++) {
          p5Util.do(elem.seq[i], 'stop');
        }
      }
      if (elem.script === undefined) {
        elem.spk.removeClass('active');
      }
    });
  });
  return arrElem
}

/*모든 qBox 클릭 후 이미지 활성
* (실제 용례는 mat61 604_101 참조.)
setqBoxSelect(
  [{ select:$('.qBox'), imgs: [$('.area1'),$('.area2')],t:1000 }]
);
*/
function setqBoxSelect(arrElem) {//
  arrElem.forEach(function (ani, idx) {
    var len = ani.select.length;
    var scnt = 0;
    var cnt = 0;
    ani.select.on("click", function () {
      if ($(this).hasClass("active")) {
        scnt++;
      } else {
        scnt--;
      }

      if (scnt == len) {
        if (!ani.t) ani.t = 0;
        timer = setInterval(function () {
          //console.log("time",ani.t)
          console.log("ani.imgs[cnt]", ani.imgs);
          ani.imgs[cnt].toggleClass('active', true);
          cnt++;
          if (cnt == ani.imgs.length) {
            clearInterval(timer);
            cnt = 0;
          }
        }, ani.t)
      } else {
        ani.imgs.forEach(function (elem) {
          elem.toggleClass('active', false);
        });
        clearInterval(timer);
        cnt = 0;
      }
    });
  });
}




/**
 * 콘텐트나 슬라이드마다 상단 헤딩(html에서의 h1 부분) 내용이 다를 경우에 사용합니다.
 * h1에 data-content, data-slide 값을 매김으로써 필요한 탭과 슬라이드에서 해당 헤딩 문구를 사용케 합니다.
 * content나 slide 둘 중 하나 또는 둘 모두 조건으로 사용할 수 있습니다.
 * 주의: 페이지에는 한 개 이상의 탭(content) 요소가 있어야 하며 그 요소에 content 클래스가 반드시 있어야 합니다.
 * (실제 용례는 mat61 102_41, 102_71 참조.)
 * */
var setHeadingText = {
  init: function () {
    window.setTimeout(this.dispenser, 100);
    var buttonArr = document.querySelectorAll('.swiperBtn, .swiper-pagination-bullet, .con_contents > .tabmenu > .button');
    buttonArr.forEach(function (button) {
      button.addEventListener('click', function () {
        setHeadingText.dispenser();
      })
    })
  },
  dispenser: function () {
    var pageHeadingArr = document.querySelectorAll('.con_head > h1');
    var contentArr = document.querySelectorAll('.con_contents > .layer > .content');

    var activatedContentNum;
    var activatedSlideNum;
    if (pageHeadingArr.length > 1) {
      contentArr.forEach(function (content, index) {
        var classList = content.classList;
        if (classList.contains('show') === true) {
          activatedContentNum = (index + 1).toString();

          var slideArr = content.querySelectorAll('.swiper-slide');
          // console.log(slideArr);
          slideArr.forEach(function (slide, index) {
            // console.log(slide);
            var classList = slide.classList;
            if (classList.contains('swiper-slide-active') === true) {
              // console.log(slide);
              activatedSlideNum = (index + 1).toString();
            }
          });
        }
      });
      // console.log(`contentNum: ${activatedContentNum}, slideNum: ${activatedSlideNum}`);
    }

    pageHeadingArr.forEach(function (pageHeading) {
      var targetContentNum;
      var targetSlideNum;

      if (pageHeading.dataset.content) {
        targetContentNum = pageHeading.dataset.content.replace(/ /gi, '').split(',');
      }
      if (pageHeading.dataset.slide) {
        targetSlideNum = pageHeading.dataset.slide.replace(/ /gi, '').split(',')
      }

      if ((!targetContentNum || targetContentNum.includes(activatedContentNum) === true)
          && (!targetSlideNum || targetSlideNum.includes(activatedSlideNum) === true)) {
        pageHeading.style.display = 'inline-block';
      } else {
        pageHeading.style.display = 'none';
      }
    })
  }
}

function getUrlPrams() {
  var queryString = window.location.search;
  var paramArr = queryString.replace('?', '').split('&');
  var urlParams = {};

  paramArr.forEach(function (param) {
    param = param.split('=');
    var key = param[0]
    urlParams[key] = param[1];
  })

  return urlParams;
}
/*펜쓰기  ?bcode=mat51&std=210_91_2 */
/*setBtnDrawWrapEvents($('.slide2 .btnDrawWrap'), $('.slide2 .drawing'));*/
function setBtnDrawWrapEvents(btn, obj) {
  var d = obj;
  var btnDrawWrap = btn;
  var btnDraw = btnDrawWrap.children('.btnDraw');
  var btnErase = btnDrawWrap.children('.btnErase');
  var btnDrawReset = btnDrawWrap.children('.btnDrawReset');

  btnDraw.on('click', function (e) {
    if (btnDraw.hasClass("straight")) d.drawing("straight", true);
    d.drawing('enabled', true);
    d.drawing("eraser", false);
    d.drawing('strokColor', '#e40013');
    d.drawing('strokWidth', 5);
  });

  btnErase.on('click', function (e) {
    if (btnDraw.hasClass("straight")) d.drawing("straight", false);
    d.drawing('enabled', true);
    d.drawing("eraser", true);
    d.drawing('strokWidth', 20);
  })

  btnDrawReset.on('click', function (e) {
    d.drawing('reset');
    btnDraw.trigger('click');
  })

  btnDraw.trigger('click');
}

var mediaSubControl = {
  relay: function (elemArr) {
    let temp = [];

    elemArr.forEach(function (elem, index) {
      var media = elem.media;
      if (index + 1 < elemArr.length) {
        var nextBtn = elemArr[index + 1].btn;
        $(media).on('finish', function () {
          nextBtn.click();
        });
      }
      //console.log("media",media.hasClass("audio-control"));
      if(media.hasClass("audio-control")){//오디오 이면
      }else{
        temp.push({btn: elem.btn, mp4: media});
      }
    });

    // 영상 제어 기능 및 탭, 스와이프 초기화 처리
    setAnimationResetEvents(setAnimationEvents(temp));
  },
  autoplay: function (elemArr) {
    setTimeout(function () {
      if (Ui.scorm != "true") {
        mediaSubControl.autoPlayExec(elemArr);
      }
      var triggerArr = document.querySelectorAll(
          '.swiperBtn, .swiper-pagination-bullet, .con_contents > .tabmenu > .button, .tab-cover .tabs > li'
      );
      triggerArr.forEach(function (trigger) {
        trigger.addEventListener('click', function () {
          mediaSubControl.autoPlayExec(elemArr);
        })
      })

    }, 100)
  },
  autoPlayExec: function (elemArr) {
    elemArr.forEach(function (elem) {
      var container = elem.container;
      var btn = elem.btn;
      // console.log(container);
      if ($(container).hasClass('content')) {
        // console.log('content!');
        if ($(container).hasClass('show')) {
          // console.log('content activated!');
          $(btn).click();
        }
      } else if ($(container).hasClass('swiper-slide')) {
        // console.log('slide!');
        if ($(container).hasClass('swiper-slide-active')) {
          // console.log('slide activated!');
          $(btn).click();
        }
      } else if ($(container).hasClass('js-cont')) {
        // console.log('subTab!');
        if ($(container).hasClass('dns') !== true) {
          // console.log('subTab activated!');
          $(btn).click();
        }
      } else {
        console.log('예기치 않은 문제가 발생했습니다. 사용법과 코드를 확인하세요.');
      }

    })
  }
}
/*상단 교과서 페이지 체인지 함수
  ePageChange($("#tab1"), [39,[40,41]]);
  ePageChange($("#swiper1"), [39,40]);
*/
function ePageChange(target, arrObj) {
  var tab = target;
  var isTab = target.hasClass("tabmenu");
  var isSlide = target.hasClass("swiper");
  var arr = arrObj;
  if (Array.isArray(arrObj[0])) {
    $("#page_std>header>div button.go_epno").val(arrObj[0][0]);
    $("#page_std>header>div button.go_epno").find('dd').text(arrObj[0].join(' ~ '));
  } else {
    $("#page_std>header>div button.go_epno").val(arrObj[0]);
    $("#page_std>header>div button.go_epno").find('dd').text(arrObj[0]);
  }

  if (isTab) {
    tab.on("change", function (e, data) {
      if (Array.isArray(arrObj[data.idx - 1])) {
        //배열 일 경우
        var page = arrObj[data.idx - 1][0];
        var txt = arrObj[data.idx - 1].join(' ~ ');
      } else {
        var page = arrObj[data.idx - 1];
        var txt = arrObj[data.idx - 1];
      }

      if (page) {
        $("#page_std>header>div button.go_epno").val(page);
        $("#page_std>header>div button.go_epno").find('dd').text(txt);
      }
    });
  } else {
    if (isSlide) {
      tab.data("swiper").on("slideChange", function () {
        console.log("test", tab.data("swiper").activeIndex); // 스와이퍼 체인지 이벤트
        if (Array.isArray(arrObj[data.idx - 1])) {
          //배열 일 경우
          var page = arrObj[tab.data("swiper").activeIndex][0];
          var txt = arrObj[tab.data("swiper").activeIndex].join(' ~ ');
        } else {
          var page = arrObj[tab.data("swiper").activeIndex];
          var txt = arrObj[tab.data("swiper").activeIndex];
        }
        if (page) {
          $("#page_std>header>div button.go_epno").val(page);
          $("#page_std>header>div button.go_epno").find('dd').text(txt);
        }
      });
    }
  }
}



/**************************************** */
/*** 객체형 Class: New로 instance 생성 *** */
/**************************************** */

(function ($) {
  "use strict";

  // CharactorOne: 1개 sequence 제어
  var CharactorOne = CharactorOne || (function () {
    return Class.extend({
      init: function (sequenceTar, audio, autoPlay) {
        this.sequenceTar = sequenceTar;
        this.sequenceTar.addClass(utilx.nodot(utilx.isCharactor));
        this.audio = audio;

        this.sequenceTar.on(click, $.proxy(function () {
          if (this.sequenceTar.hasClass("active")) {
            this.change(2);
          } else {
            this.change(1);
          }
        }, this));
        if (this.audio) {
          this.audio.on("finish", $.proxy(function (e) {
            this.change(1);
          }, this));
        }

        if (autoPlay) {
          this.sequenceTar.trigger(click);
        }

        utilx.addCharactorList(this);
      },

      change: function (idx) {
        if (idx == 1) {
          //this.sequenceTar.sequence("stop").removeClass("active");
          p5Util.do(this.sequenceTar, "stop").removeClass("active");
          this.sequenceTar.find(".bubbleBox").hide();
          if (this.audio) this.audio.audioControl("stop");
        } else {
          //this.sequenceTar.sequence("play").addClass("active");
          p5Util.do(this.sequenceTar, "play").addClass("active");
          this.sequenceTar.find(".bubbleBox").show();
          if (this.audio) this.audio.audioControl("play");
        }
      },

      destroy: function () {
        this.sequenceTar.off(click);
        if (this.audio) this.audio.off("finish");
      }
    });
  })();

  // CharactorTwo: 2개 sequence 제어
  var CharactorTwo = CharactorTwo || (function () {
    return Class.extend({
      init: function (sequenceTar1, sequenceTar2, audio, autoPlay, isClick) {
        this.sequenceTar1 = sequenceTar1;
        this.sequenceTar1.addClass(utilx.nodot(utilx.isCharactor));
        this.sequenceTar2 = sequenceTar2;
        this.sequenceTar2.addClass(utilx.nodot(utilx.isCharactor));

        this.audio = audio;

        if (isClick) {
          this.sequenceTar1.on(click, $.proxy(function () {
            this.change(2);
          }, this));

          this.sequenceTar2.on(click, $.proxy(function () {
            this.change(1)
          }, this));
        }

        if (this.audio) {
          this.audio.on("finish", $.proxy(function (e) {
            this.change(1)
          }, this));
        }
        if (autoPlay) {
          this.change(1);
        }

        utilx.addCharactorList(this);
      },

      change: function (idx) {
        if (idx == 1) {
          //this.sequenceTar2.sequence("stop").hide();
          //this.sequenceTar1.sequence("play").show();
          p5Util.do(this.sequenceTar2, "stop").hide();
          p5Util.do(this.sequenceTar1, "play").show();
          this.sequenceTar2.find(".bubbleBox").hide();
          if (this.audio) this.audio.audioControl("stop");
        } else {
          //this.sequenceTar1.sequence("stop").hide();
          //this.sequenceTar2.sequence("play").show();
          p5Util.do(this.sequenceTar1, "stop").hide();
          p5Util.do(this.sequenceTar2, "play").show();
          this.sequenceTar2.find(".bubbleBox").show();
          if (this.audio) this.audio.audioControl("stop").audioControl("play");
        }
      },

      destroy: function () {
        this.sequenceTar1.off(click);
        this.sequenceTar2.off(click);
        if (this.audio) this.audio.off("finish");
      }
    });
  })();

  // CharactorGroup: 여러개 sequence 제어
  var CharactorGroup = CharactorGroup || (function () {
    return Class.extend({
      init: function (...args) {
        this.list = args;
        $(this.list).each(function (_idx, _m) {
          $(this).addClass(utilx.nodot(utilx.isCharactor));
        });

        this.change(1);

        utilx.addCharactorList(this);
      },

      change: function (idx) {
        $(this.list).each(function (_i, _m) {
          if (utilx.exist$($(this))) {
            //(_i + 1 == idx) ? $(this).sequence("play").show() : $(this).sequence("stop").hide();
            (_i + 1 == idx) ? p5Util.do($(this), "play").show() : p5Util.do($(this), "stop").hide();
          }
        });
      },

      destroy: function () {
        if (this.list != null) {
          $(this.list).each(function (_i, _m) {
            //if (utilx.exist$($(this))) $(this).sequence("stop").hide();
            if (utilx.exist$($(this))) p5Util.do($(this), "stop").hide();
          });
          this.list = null;
        }
      },
    });
  })();

  window.CharactorOne = CharactorOne;
  window.CharactorTwo = CharactorTwo;
  window.CharactorGroup = CharactorGroup;
})(jQuery);