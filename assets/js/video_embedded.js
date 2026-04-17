jQuery(function ($) {

    $(document).on('click', '.request-loader', function () {
        var videoUrl = $(this).data('video');
        var $overlay = $('#modal-overlay');
        var $videoFrame = $('#my-video-frame');

        if (!videoUrl) return;

        $videoFrame.attr('src', videoUrl + '?autoplay=1');
        $overlay.css('display', 'flex');
    });

    $(document).on('click', '.my-close', function () {
        closeVideoModal();
    });

    $(document).on('click', '#modal-overlay', function (e) {
        if (e.target === this) {
            closeVideoModal();
        }
    });

    function closeVideoModal() {
        var $overlay = $('#modal-overlay');
        var $videoFrame = $('#my-video-frame');

        $overlay.hide();
        $videoFrame.attr('src', '');
    }

});
