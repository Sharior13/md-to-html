//paragraph factory function
const p = (text)=>{ 
    return {
        type: "paragraph",
        text
    }
};

//headers factory function
const h = (level, text)=>{
    return {
        type: "heading",
        level,
        text
    }
};

//blockquote factory function
const q = (text)=>{
    return {
        type: "blockquote",
        text
    }
};

//horizontal line factory function
const hr = ()=>{
    return {
        type: "hr"
    }
}

//ordered list factory function
const ol = (...items)=>{
    return {
        type: "list",
        ordered: true,
        items
    }
};

//un-ordered list factory function
const ul = (...items)=>{
    return {
        type: "list",
        ordered: false,
        items
    }
};

//code fence factory function
const code = (lang, text)=>{
    return {
        type: "code",
        lang: lang || null,
        text
    }
};

export { p, h, q, hr, ol, ul, code };