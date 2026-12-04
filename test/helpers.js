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

export { p, h, q, hr };