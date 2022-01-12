let template = `
<style>
</style>
<div>
    <div class="header">
        <div class="brand-info">
            <a href="##hb_native_asset_link_id_2##" target="_blank" class="pb-click" hb_native_asset_id="2">
                <div style="background-image: url(##hb_native_asset_id_2##);width: 20px;height: 20px;" hb_native_asset_id="2"></div>
            </a>
            <div>
                <p class="brand-name" class="pb-click" hb_native_asset_id="3">##hb_native_asset_id_3##</p>
                <p class="brand-label">Sponsored</p>
            </div>
        </div>
        <p class="headline">
            <div class="pb-click" hb_native_asset_id="4">##hb_native_asset_id_4##</div>
        </p>
    </div>

    <div class="image" hb_native_asset_id="1" style="background-image: url(##hb_native_asset_id_1##);width: 150px;height: 50px;"></div>

    <div class="cta-container">
        <p class="title">
            <div class="pb-click" hb_native_asset_id="5">##hb_native_asset_id_5##</div>
        </p>
        <a target="_blank" class="cta pb-click" href="##hb_native_linkurl##" rel="noreferrer" hb_native_asset_id="6">
            ##hb_native_asset_id_6##
        </a>
    </div>
</div>`;

function renderLegacyAd(assets) {
    let assetMacroMap = {
        title: "##hb_native_asset_id_5##",
        body: "##hb_native_asset_id_4##",
        sponsoredBy: "##hb_native_asset_id_3##",
        image: "##hb_native_asset_id_1##",
        icon: "##hb_native_asset_id_2##",
        clickUrl: "##hb_native_linkurl##",
        cta: "##hb_native_asset_id_6##",
    };

    assets.forEach(asset => {
        let macro = assetMacroMap[asset.key];
        template = template.replace(macro, asset.value);
    });

    return template;
}

window.renderAd = (data) => {
    if (Array.isArray(data)) {
        return renderLegacyAd(data);
    }

    const getAssetValue = (asset) => {
        if (asset.img) {
            return asset.img.url;
        }
        if (asset.data) {
            return asset.data.value;
        }
        if (asset.title) {
            return asset.title.text;
        }
        if (asset.video) {
            return asset.video.vasttag;
        }
    }

    data.assets.forEach(asset => {
        template = template.replace(`##hb_native_asset_id_${asset.id}##`, getAssetValue(asset));
        if (asset.link && asset.link.url) {
            template = template.replace(`##hb_native_asset_link_id_${asset.id}##`, asset.link.url);
        }
    });

    template = template.replaceAll("##hb_native_linkurl##", data.link.url);
    return template;
}

window.postRenderAd = (bid) => {
    let ortb = bid.ortb;
    if (!ortb || !ortb.eventtrackers) return;
    // filter for "viewable-mrc50" and "viewable-mrc100"
    let i = 1;
    ortb.eventtrackers.filter(ev => ev.event == 2 || ev.event == 3).forEach(tracker => {
        let viewabilityRecord = {
            vid: bid.adId + i++,
            tracker: {
                value: tracker.url,
                method: tracker.method == 1 ? 'img' : 'js', // method 1: img, 2: js
            },
            criteria: {
                inViewThreshold: tracker.event == 2 ? 0.5 : 1.0,
                timeInView: 1000,
            },
            message: 'Prebid Viewability',
            action: 'startMeasurement',
        };

        let message = JSON.stringify(viewabilityRecord);
        console.log('sending message to parent:', message);
        window.parent.postMessage(message, '*');
    });
};
