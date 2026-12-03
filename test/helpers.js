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

export { p, h };