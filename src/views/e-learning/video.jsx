import React, { useState, useEffect } from 'react';
import { Card, InputTextarea, Button } from "primereact";
import { useHistory } from 'react-router-dom';
import ReactPlayer from 'react-player'
import { ElearningModel, AttachmentModel } from '../../models'
import { Loading } from '../../components/customComponent'
import GROBAL from "../../GLOBAL"
import { translateElearn } from "./component/translater";

const language = localStorage.getItem("language") || "th"
const translate = translateElearn.video[language];

const e_learning_model = new ElearningModel()
const attachment_model = new AttachmentModel()
const View = ({ match }) => {
    const [state, setState] = useState({
        globalFilter: "",
        show_modal: false,
        e_learning_table_uuid: "",
        loading: true,
        vdo: "",
        attachment: [],
        itemVideoSrc: '',
    });

    useEffect(() => {
        _fetchData();
    }, []);

    const _fetchData = async () => {
        let videoData = []
        let e_learning = await e_learning_model.getElearningById({ e_learning_table_uuid: match.params.id });
        let attachment = await attachment_model.getAttachmentByRefId({ ref_id: match.params.id });
        attachment.data?.map((item, idx) => {
            videoData.push({
                itemVideoSrc: `${GROBAL.BASE_SERVER.URL}upload/getUpload/${item.ref_vdo}`,
                alt: `Description for Video ${idx + 1}`,
                title: `Title ${idx + 1}`,
            })
        })
        let { e_learning_table_uuid, e_learning_name, title, file, description } = e_learning.data[0] || {}
        setState({
            ...state,
            e_learning_table_uuid,
            e_learning_name,
            title,
            file,
            description,
            e_learning: e_learning.data,
            loading: false,
            itemVideoSrc: videoData.length > 0 ? videoData[0].itemVideoSrc : '',
        });
    };

    const history = useHistory();
    const handleGoBack = () => {
        history.goBack();
    };

    return (
        <div className='p-4'>
            <Loading show={state.loading} />
            <div className="flex justify-end items-center">
                <i
                    className='text-4xl pi pi-arrow-circle-left hover:cursor-pointer mb-4 text-blue-700'
                    onClick={handleGoBack}
                >
                </i>
            </div>
            <Card>
                <label className="text-4xl justify-center items-center flex">{`${translate.videoTitle} ${state.title} / ${translate.videoeLearning} ${state.e_learning_name}`}</label>
                <div className='player-wrapper item-center justify-center flex mt-12 mb-8'>
                    <ReactPlayer
                        className='react-player fixed-bottom'
                        url={`${state.itemVideoSrc}`}
                        width='40%'
                        height='100%'
                        controls={true}
                        playing={true}
                    />
                </div>
                <label className='font-bold text-xl'>{translate.videoDescription}</label>
                <InputTextarea
                    className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
                    value={state.description || ''}
                    onChange={(e) => setState({ ...state, description: e.target.value })}
                    disabled
                />
            </Card>
        </div>
    );
}

export default View;
