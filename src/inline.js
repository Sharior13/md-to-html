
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

        //plain characters
        output += escapeHtml(text[i]);
        i++;
    }

    return output;
};

export { parseInline, escapeHtml };