import { useParams } from 'react-router';
import {
    useGetBananaByIdQuery,
    useGetBananasQuery,
    usePutBananaMutation,
} from './bananasApiSlice';
import { useState } from 'react';

const ViewBanana = () => {
    const { bananaId } = useParams<{ bananaId: string }>();

    const [editMode, setEditMode] = useState(false);
    const [updatedVariety, setUpdatedVariety] = useState('');
    const [updatedRating, setUpdatedRating] = useState('');
    const [showSuccess, setShowSuccess] = useState(false);

    const {
        data,
        isError: isQueryError,
        isLoading: isQueryLoading,
        isFetching: isQueryFetching,
        refetch: refetchQuery,
    } = useGetBananaByIdQuery(bananaId as string);
    const [putBanana, { isLoading: isPutLoading, isError: isPutError }] =
        usePutBananaMutation();
    const { isFetching: isGetFetching, refetch: refetchGet } =
        useGetBananasQuery();

    const handleEdit = () => {
        if (data?.data) {
            setUpdatedVariety(data.data.variety);
            setUpdatedRating(String(data.data.rating));
        }
        setEditMode(true);
    };

    const handleCancel = () => {
        setEditMode(false);
    };

    const refetchQueryAndGet = async () => {
        await refetchQuery();
        await refetchGet();
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        console.log('Updating Banana:', updatedVariety, updatedRating);

        try {
            const putResult = await putBanana({
                id: bananaId as string,
                variety: updatedVariety,
                rating: Number(updatedRating),
            }).unwrap();

            if (putResult.errorMessage) {
                throw new Error(putResult.errorMessage);
            }

            await refetchQueryAndGet();
            setShowSuccess(true);
            setEditMode(false);
        } catch (error) {
            console.error('Error adding banana:', error);
        }
    };

    if (isQueryLoading) {
        return <div>Loading...</div>;
    }
    if (isQueryError) {
        return <div>Error loading banana.</div>;
    }
    const banana = data?.data;
    if (!banana) {
        return <div>Banana not found.</div>;
    }

    const unchanged =
        banana.variety === updatedVariety &&
        banana.rating === Number(updatedRating);
    const isLoading = isPutLoading || isQueryFetching || isGetFetching;
    const submitDisabled =
        isLoading || unchanged || !updatedVariety || updatedRating === '';
    const cancelDisabled = isLoading;

    return (
        <div>
            <h1>Banana Details</h1>
            <p>ID: {banana.id}</p>
            <p>Created At: {new Date(banana.createdOn).toLocaleString()}</p>

            {editMode ? (
                <div>
                    <form onSubmit={handleSubmit}>
                        <div>
                            <label htmlFor='variety'>Variety:</label>
                            <input
                                type='text'
                                id='variety'
                                name='variety'
                                value={updatedVariety}
                                required
                                onChange={(e) => {
                                    setUpdatedVariety(e.target.value);
                                }}
                                disabled={isLoading}
                            />
                        </div>
                        <div>
                            <label htmlFor='rating'>Rating:</label>
                            <input
                                type='number'
                                id='rating'
                                name='rating'
                                value={updatedRating}
                                required
                                onChange={(e) => {
                                    setUpdatedRating(e.target.value);
                                }}
                                disabled={isLoading}
                            />
                        </div>
                        <button type='submit' disabled={submitDisabled}>
                            Update Banana
                        </button>
                        <button
                            type='button'
                            disabled={cancelDisabled}
                            onClick={handleCancel}
                        >
                            Cancel
                        </button>
                        {isPutError && (
                            <p>Error updating banana. Please try again.</p>
                        )}
                    </form>
                </div>
            ) : (
                <div>
                    <p>Variety: {banana.variety}</p>
                    <p>Rating: {banana.rating}</p>
                    <button onClick={handleEdit}>Edit</button>
                </div>
            )}
            {showSuccess && (
                <div>
                    <h2>Banana updated successfully!</h2>
                    <button
                        onClick={() => {
                            setShowSuccess(false);
                        }}
                    >
                        Close
                    </button>
                </div>
            )}
        </div>
    );
};

export default ViewBanana;
