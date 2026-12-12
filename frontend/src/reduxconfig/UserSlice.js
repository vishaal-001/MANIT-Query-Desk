import { createSlice } from "@reduxjs/toolkit";


const getDataFromStorage = () => {
    const data = localStorage.getItem("userinfo");
    if (data == undefined || data == null) {
        return {
            islogin: false,
            name: undefined,
            role: undefined,
            token: undefined
        }
    }
    else {
        return JSON.parse(data)
    }
}

const slice = createSlice({
    name: "user",
    initialState: {
        value: getDataFromStorage(),
    },
    reducers: {
        addUserData: (state, action) => {
            const data = { ...action.payload, islogin: true }
            state.value = data
        },
        remUserData: (state) => {
            state.value = {
                islogin: false,
                name: undefined,
                role: undefined,
                token: undefined
            }
        }

    }
});

export default slice.reducer;

export const { addUserData, remUserData } = slice.actions;
