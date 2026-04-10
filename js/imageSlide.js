
var imageSlide = function (container) { new ImageSlide(container); }

function ImageSlide (container) {
	this.container = container;
	this.prevBtn = container.querySelector('.imageSlidePrevBtn');
	this.nextBtn = container.querySelector('.imageSlideNextBtn');
	this.slideImage = convertArray(container.querySelectorAll('.slides'));
	this.sliderTab = convertArray(container.querySelectorAll('.dots > span'));
	this.imageIndex = 1;
	this.pageBtnSet(this.imageIndex);
	this.startSlide();
}

ImageSlide.prototype.startSlide = function () {
	var self = this;

	this.prevBtn.addEventListener('click', this.moveSlide.bind(this.prevBtn, this));
	this.nextBtn.addEventListener('click', this.moveSlide.bind(this.nextBtn, this));
	
	[].forEach.call(this.slideImage, function(val, idx){
		// val.addEventListener('mouseup', self.moveSlide.bind(val, self));
		val.addEventListener('mousedown', self.swipeSlideDown.bind(val, self));
		val.addEventListener('touchstart', self.swipeSlideDown.bind(val, self));
		val.addEventListener('mouseup', self.swipeSlideUp.bind(val, self));
		val.addEventListener('touchend', self.swipeSlideUp.bind(val, self));
		val.setAttribute('idx',idx+1);
	});
	[].forEach.call(this.sliderTab, function(val, idx){
		val.addEventListener('click', self.moveSlide.bind(val, self));
		val.setAttribute('idx', idx+1);
	});

	this.container.addEventListener('touchmove', function (event) {
        event.preventDefault();
        event.stopPropagation();
    });

	this.pageBtnSet(this.imageIndex);
	this.activeTab(this.imageIndex);
	this.viewImage(this.imageIndex);
}
ImageSlide.prototype.moveSlide = function (ImageSlide, e) {
	if (ImageSlide.sliderTab.indexOf(this) != -1) ImageSlide.imageIndex = parseInt(this.getAttribute('idx'));
	else if ([].indexOf.call(ImageSlide.slideImage, this) != -1) {
		var result = ImageSlide.moveImage(ImageSlide, e);
		ImageSlide.changeIndex(result);
	}
	else ImageSlide.changeIndex(this);
	
	ImageSlide.changeSlidePage();
}
ImageSlide.prototype.changeIndex = function (target) {console.log('target', target)
	if (!target || target instanceof Object && target.className.indexOf('Prev') != -1) {
		this.imageIndex = (this.imageIndex > 1) ? this.imageIndex-1 : 1;
	}
	else if (target || target instanceof Object && target.className.indexOf('Next') != -1) {
		this.imageIndex = (this.imageIndex < this.slideImage.length) ? this.imageIndex+1 : this.slideImage.length;
	}
	return this.imageIndex;
}
ImageSlide.prototype.moveImage = function (ImageSlide, event) {
	var containerSize = {
		left: ImageSlide.container.getBoundingClientRect().left,
		right: ImageSlide.container.getBoundingClientRect().right,
	}
	containerSize.center = (containerSize.right + containerSize.left)/2;
	return event.clientX > containerSize.center;
}
ImageSlide.prototype.swipeSlideDown = function (ImageSlide, event) {
	// event.preventdefault();
	ImageSlide.startLeft = (event.type === 'mousedown') ? event.clientX : event.touches[0].clientX;
	
}
ImageSlide.prototype.swipeSlideUp = function (ImageSlide, event) {
	var result, isMove = false;

	ImageSlide.endLeft = (event.type === 'mouseup') ? event.clientY : event.changedTouches[0].clientX;

	if (ImageSlide.startLeft && ImageSlide.endLeft) {
		if (ImageSlide.endLeft - ImageSlide.startLeft > 30) {
			result = false;
			isMove = true;
		}
		else if (ImageSlide.startLeft - ImageSlide.endLeft > 30) {
			result = true;
			isMove = true;
		}
	}

	ImageSlide.startLeft = undefined;
	ImageSlide.endLeft = undefined;

	if (isMove) {console.log('result', result)
		ImageSlide.changeIndex(result);
		console.warn('imageIndex: ', ImageSlide.imageIndex);
		ImageSlide.changeSlidePage();
	}
}

ImageSlide.prototype.changeSlidePage = function () {
	this.activeTab(this.imageIndex);
	this.viewImage(this.imageIndex);
	this.pageBtnSet(this.imageIndex);
}

ImageSlide.prototype.viewImage = function (idx) {
	this.hideImage();
	this.slideImage[idx-1].style.display = 'block';
}
ImageSlide.prototype.hideImage = function () {
	[].forEach.call(this.slideImage, function(val, idx){
		val.style.display = 'none';
	});
}
ImageSlide.prototype.activeTab = function (idx) {
	this.unActiveTab();
	this.sliderTab[idx-1].classList.add('active');
}
ImageSlide.prototype.unActiveTab = function () {
	[].forEach.call(this.sliderTab, function(val, idx){
		if (val.classList.contains('active')) val.classList.remove('active');
	});
}

ImageSlide.prototype.pageBtnSet = function (idx) {
	if (idx === 1) {
		this.prevBtn.classList.add('dim');
		if (this.nextBtn.classList.contains('dim')) this.nextBtn.classList.remove('dim');
	}
	else if (idx === this.slideImage.length) {
		if (this.prevBtn.classList.contains('dim')) this.prevBtn.classList.remove('dim');
		this.nextBtn.classList.add('dim');
	}
	else {
		if (this.prevBtn.classList.contains('dim')) this.prevBtn.classList.remove('dim');
		if (this.nextBtn.classList.contains('dim')) this.nextBtn.classList.remove('dim');
	}
}

function convertArray (elements) {
	for (var i = 0, array = []; i < elements.length; i++) array.push(elements[i]);
	return array;
}
