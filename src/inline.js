//escape html
const escapeHtml = (text)=>{
    return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
};

//helper functions
const findItalicClose = (text, from)=>{
    let j = from;
    while(j < text.length){
        //find last asterik
        if(text[j] === "*"){
            //case of bold inside italic
            if(text[j+1] === "*"){
                j += 2;
                continue;
            }
            return j;
        }
        j++;
    }
    //no closing asterik
    return -1;
};
const findBoldClose = (text, from)=>{
    let j = from;
    while(j < text.length){
        //find last two asteriks
        if(text[j] === "*" && text[j+1] === "*"){
            return j;
        }
        j++;
    }

    //no closing asteriks
    return -1;
};
const isSafeUrl = (url)=>{
    const u = url.trim().toLowerCase();
    if(u.startsWith("http://") || u.startsWith("https://") || u.startsWith("mailto:")){
        return true;
    }
    //anything else is only allowed if it has no scheme
    const colon = u.indexOf(":");
    const slash = u.indexOf("/");
    return colon === -1 || (slash !== -1 && slash < colon);
};

const parseInline = (text)=>{
    let output = "";
    let i = 0;
    
    while(i < text.length){
        //check for code
        if(text[i] === "`"){
            const end = text.indexOf("`", i+1);
            if(end > i+1){
                output += `<code>${escapeHtml(text.slice(i+1, end))}</code>`;
                i = end + 1;
                continue;
            }
        }
        //check for bold
        if(text[i] === "*" && text[i+1] === "*"){
            const end = findBoldClose(text, i+2);
            if(end > i+2){
                const inner = text.slice(i+2, end);
                //add to output and also recurse for inner cases
                output += `<strong>${parseInline(inner)}</strong>`;
                i = end + 2;
                continue;
            }
        }

        //check italic
        if(text[i] === "*"){
            const end = findItalicClose(text, i+1);
            if(end > i+1){
                const inner = text.slice(i+1, end);
                //add to output and also recurse for inner cases
                output += `<em>${parseInline(inner)}</em>`;
                i = end + 1;
                continue;
            }
        }

        //check images
        if(text[i] === "!" && text[i+1] === "["){
            const endAlt = text.indexOf("]", i+2);
            if(endAlt !== -1 && text[endAlt+1] === "("){
                const endUrl = text.indexOf(")", endAlt+2);
                if(endUrl !== -1){
                    const url = text.slice(endAlt+2, endUrl).trim();
                    const alt = text.slice(i+2, endAlt);
                    if(url !== "" && isSafeUrl(url)){
                        output += `<img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}">`;
                        i = endUrl + 1;
                        continue;
                    }
                }
            }
        }

        //check links
        if(text[i] === "["){
            const endLabel = text.indexOf("]", i+1);
            if(endLabel !== -1 && text[endLabel+1] === "("){
                const endUrl = text.indexOf(")", endLabel+2);
                if(endUrl !== -1){
                    const url = text.slice(endLabel+2, endUrl).trim();
                    const label = text.slice(i+1, endLabel);
                    if(label.trim() !== "" && url !== "" && isSafeUrl(url)){
                        output += `<a href="${escapeHtml(url)}">${parseInline(label)}</a>`;
                        i = endUrl + 1;
                        continue;
                    }
                }
            }
        }

        //plain characters
        output += escapeHtml(text[i]);
        i++;
    }

    return output;
};

export { parseInline, escapeHtml };