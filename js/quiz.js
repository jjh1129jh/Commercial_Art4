//멀티체크
var multiCheckArr = [];
var multiCheckIndex = 0;
var multiCheck = function(area){
	this.area = area;
	this.check = area.find('li');
	this.index = multiCheckIndex;	
	multiCheckArr[multiCheckIndex] = this;
	multiCheckIndex++;
	this.init();	
}

multiCheck.prototype.init = function(){
	var target = this;
	var limit = target.area.data('limit');
	console.log('test');
	
	target.check.on('click', function(){		
        
        var check = "";
		var num;
		var idx = $(this).index();
			if(typeof limit === 'undefined'){//선택 갯수 무제한		
			$(this).toggleClass('check_on');		
			
			for(var i=0,j=target.check.length; i<j; i++){			
				if( $(target.check).eq(i).hasClass('check_on')){
					if(check =="") num = i
					else num = ","+i
					check+=num;
				}
			}			
		}else{//선택 갯수 제한		
			var cnt=0;
			for(var i=0,j=target.check.length; i<j; i++){			
				if( $(target.check).eq(i).hasClass('check_on')){
					cnt++;
				}
			}
			if(cnt < limit || $(target.check).eq(idx).hasClass('check_on')){
				$(this).toggleClass('check_on');
				for(var i=0,j=target.check.length; i<j; i++){			
					if( $(target.check).eq(i).hasClass('check_on')){
						if(check =="") num = i
						else num = ","+i
						check+=num;
					}
				}
			}
		}
	})
}

$(function () {
    var qList = $('.q_list');
	console.log('qList',qList.length);
	for(var i=0;i<qList.length;i++){
		new multiCheck(qList.eq(i));
	}
});
